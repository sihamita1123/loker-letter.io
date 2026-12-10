import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const outputDir = path.resolve('.impeccable/review');
fs.mkdirSync(outputDir, { recursive: true });
const profileDir = path.resolve('.impeccable/qa-chrome-profile');
fs.rmSync(profileDir, { recursive: true, force: true });
fs.mkdirSync(profileDir, { recursive: true });

const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  '--remote-debugging-port=0', `--user-data-dir=${profileDir}`, 'about:blank'
], { stdio: ['ignore', 'ignore', 'pipe'] });

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const browserWs = await new Promise((resolve, reject) => {
  const timeout = setTimeout(() => reject(new Error('Chrome did not start')), 15000);
  chrome.stderr.on('data', chunk => {
    const match = chunk.toString().match(/DevTools listening on (ws:\/\/[^\s]+)/);
    if (match) { clearTimeout(timeout); resolve(match[1]); }
  });
  chrome.once('error', reject);
});

const ws = new WebSocket(browserWs);
await new Promise((resolve, reject) => {
  ws.addEventListener('open', resolve, { once: true });
  ws.addEventListener('error', reject, { once: true });
});
let nextId = 0;
const pending = new Map();
const listeners = new Map();
ws.addEventListener('message', event => {
  const message = JSON.parse(event.data);
  if (message.id) {
    const request = pending.get(message.id);
    if (!request) return;
    pending.delete(message.id);
    if (message.error) request.reject(new Error(JSON.stringify(message.error)));
    else request.resolve(message.result);
    return;
  }
  const key = `${message.sessionId || ''}:${message.method}`;
  for (const listener of listeners.get(key) || []) listener(message.params || {});
});
function on(sessionId, method, listener) {
  const key = `${sessionId}:${method}`;
  listeners.set(key, [...(listeners.get(key) || []), listener]);
}
function send(method, params = {}, sessionId) {
  const id = ++nextId;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
  });
}

const studentId = '00000000-0000-0000-0000-000000000001';
const school = { id: 1, name: 'Home School', code: 'HOME-001', email_domain: 'students.school.ca', is_active: true };
const profile = { id: studentId, locker_number: 524, school_id: 1, full_name: 'Preview Student', email: 'preview@example.test', preferred_language: 'English', schools: school };
const progress = { id: 1, student_id: studentId, month_date: '2026-12-01', achievement: 'Consistently contributed to class discussions', upcoming_goal: 'Create a steady reading routine', points_claimed: 12, claimed_at: '2026-12-03T12:00:00Z', created_at: '2026-12-03T12:00:00Z' };
const content = [
  { id: 1, student_id: studentId, month_date: '2026-12-01', activity_type: 'story', points_earned: 2, created_at: '2026-12-04T12:00:00Z' },
  { id: 2, student_id: studentId, month_date: '2026-12-01', activity_type: 'riddle', points_earned: 6, created_at: '2026-12-05T12:00:00Z' }
];
const feedback = { id: 1, student_id: studentId, month_date: '2026-12-01', rating: 5, review: 'Preview feedback', created_at: '2026-12-06T12:00:00Z' };
const rewards = [
  { id: 1, student_id: studentId, reward_type: 'voucher_50', redeemed_at: '2026-12-06T12:00:00Z', fulfilled: false, profiles: { full_name: 'Preview Student', locker_number: 524 } }
];
const schools = [school, { id: 2, name: 'Westwood High', code: 'WEST-002', email_domain: 'students.westwood.ca', is_active: true }];

function mockPayload(url, singular) {
  const table = url.pathname.split('/rest/v1/')[1]?.split('?')[0];
  const single = value => singular ? value : [value];
  switch (table) {
    case 'profiles': return singular ? profile : [profile];
    case 'schools': return singular ? school : schools;
    case 'monthly_progress': return single(progress);
    case 'content_points': return singular ? content[0] : content;
    case 'feedback': return single(feedback);
    case 'rewards': return url.searchParams.has('fulfilled') ? rewards : [];
    case 'admin_settings': return { setting_value: 'preview' };
    case 'volunteers': return singular ? null : [];
    default: return [];
  }
}

async function createPage(scenario) {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const errors = [];
  on(sessionId, 'Runtime.exceptionThrown', params => errors.push(params.exceptionDetails?.text || 'Runtime exception'));
  await send('Page.enable', {}, sessionId);
  await send('Runtime.enable', {}, sessionId);
  await send('Emulation.setDeviceMetricsOverride', { width: scenario.width, height: scenario.height, deviceScaleFactor: 1, mobile: scenario.mobile }, sessionId);
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `
    localStorage.setItem('theme', 'dark');
    ${scenario.authenticated ? `localStorage.setItem('ll_session', JSON.stringify({ id: '${studentId}', locker_number: 524, full_name: 'Preview Student', school_id: 1 }));` : ''}
    ${scenario.staff === 'volunteer' ? `localStorage.setItem('volunteer_panel_unlocked', 'true');` : ''}
    ${scenario.staff === 'admin' ? `localStorage.setItem('admin_access_password', 'true');` : ''}
  ` }, sessionId);
  await send('Fetch.enable', { patterns: [{ urlPattern: 'https://tfxwgtowpgvsdbqhauwo.supabase.co/*', requestStage: 'Request' }] }, sessionId);
  on(sessionId, 'Fetch.requestPaused', async request => {
    const { requestId, request: http } = request;
    const headers = Object.fromEntries(Object.entries(http.headers || {}).map(([key, value]) => [key.toLowerCase(), value]));
    const singular = (headers.accept || '').includes('vnd.pgrst.object');
    const cors = [
      { name: 'Access-Control-Allow-Origin', value: '*' },
      { name: 'Access-Control-Allow-Headers', value: '*' },
      { name: 'Access-Control-Allow-Methods', value: 'GET,HEAD,POST,PATCH,OPTIONS' },
      { name: 'Content-Type', value: 'application/json; charset=utf-8' },
      { name: 'Content-Range', value: '0-0/1' }
    ];
    if (http.method === 'OPTIONS') {
      await send('Fetch.fulfillRequest', { requestId, responseCode: 200, responseHeaders: cors, body: '' }, sessionId);
      return;
    }
    if (!['GET', 'HEAD'].includes(http.method)) {
      errors.push(`Unexpected mutating Supabase request blocked: ${http.method} ${http.url}`);
      await send('Fetch.fulfillRequest', { requestId, responseCode: 403, responseHeaders: cors, body: Buffer.from(JSON.stringify({ message: 'Mutation blocked by QA harness' })).toString('base64') }, sessionId);
      return;
    }
    const payload = mockPayload(new URL(http.url), singular);
    await send('Fetch.fulfillRequest', { requestId, responseCode: 200, responseHeaders: cors, body: Buffer.from(JSON.stringify(payload)).toString('base64') }, sessionId);
  });
  return { targetId, sessionId, errors };
}

async function evaluate(sessionId, expression) {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, sessionId);
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text || 'Evaluation failed');
  return result.result?.value;
}

async function capture(scenario) {
  const page = await createPage(scenario);
  const loaded = new Promise(resolve => on(page.sessionId, 'Page.loadEventFired', resolve));
  await send('Page.navigate', { url: scenario.url }, page.sessionId);
  await Promise.race([loaded, delay(15000)]);
  await evaluate(page.sessionId, 'document.fonts.ready.then(() => true)');
  await delay(900);
  if (scenario.name === 'desktop' || scenario.name === 'mobile') {
    await evaluate(page.sessionId, `document.querySelector('[data-activity="riddle"]').click(); document.getElementById('preview-title').textContent`);
  }
  if (scenario.light) await evaluate(page.sessionId, `document.querySelector('[data-theme-toggle]').click(); document.documentElement.dataset.theme`);
  const metrics = await evaluate(page.sessionId, `({
    width: document.documentElement.scrollWidth,
    height: Math.max(document.body.scrollHeight, document.documentElement.scrollHeight),
    viewport: window.innerWidth,
    title: document.title,
    url: location.href,
    theme: document.documentElement.dataset.theme
  })`);
  const screenshot = await send('Page.captureScreenshot', {
    format: 'png', captureBeyondViewport: true,
    clip: { x: 0, y: 0, width: scenario.width, height: Math.min(metrics.height, 16000), scale: 1 }
  }, page.sessionId);
  const file = path.join(outputDir, `${scenario.name}.png`);
  fs.writeFileSync(file, Buffer.from(screenshot.data, 'base64'));
  await send('Target.closeTarget', { targetId: page.targetId });
  return { name: scenario.name, file, metrics, errors: page.errors, overflow: metrics.width > scenario.width };
}

const pages = ['index', 'login', 'signup', 'dashboard', 'tasks', 'feedback', 'riddle', 'volunteer', 'admin'];
const scenarios = [];
for (const page of pages) {
  const authenticated = ['dashboard', 'tasks', 'feedback', 'riddle'].includes(page);
  const staff = page === 'volunteer' || page === 'admin' ? page : null;
  scenarios.push(
    { name: page === 'index' ? 'desktop' : `${page}-desktop`, url: `http://localhost:8000/public/${page}.html`, width: 1440, height: 1000, mobile: false, authenticated, staff },
    { name: page === 'index' ? 'mobile' : `${page}-mobile`, url: `http://localhost:8000/public/${page}.html`, width: 390, height: 844, mobile: true, authenticated, staff }
  );
}
scenarios.push({ name: 'desktop-light', url: 'http://localhost:8000/public/index.html', width: 1440, height: 1000, mobile: false, light: true });
scenarios.push({ name: 'mobile-light', url: 'http://localhost:8000/public/index.html', width: 390, height: 844, mobile: true, light: true });

const reports = [];
for (const scenario of scenarios) {
  try {
    const report = await capture(scenario);
    reports.push(report);
    console.log(`${report.name}: ${report.metrics.width}x${report.metrics.height}, overflow=${report.overflow}, errors=${report.errors.length}`);
  } catch (error) {
    reports.push({ name: scenario.name, error: error.message });
    console.error(`${scenario.name}: ${error.message}`);
  }
}
fs.writeFileSync(path.join(outputDir, 'qa-report.json'), JSON.stringify(reports, null, 2));
ws.close();
chrome.kill();
fs.rmSync(profileDir, { recursive: true, force: true });
