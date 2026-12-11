// Session, navigation, theme, and shared workspace behavior.
let myProfile = null;

function getSession() {
  const raw = localStorage.getItem('ll_session');
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

function setSession(user) {
  localStorage.setItem('ll_session', JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem('ll_session');
}

async function requireAuth() {
  const user = getSession();
  if (!user) {
    window.location.href = 'login.html';
    return null;
  }
  return user;
}

async function getMyProfile() {
  const session = getSession();
  if (!session) return null;

  const { data, error } = await supabase
    .from('profiles')
    .select('*, schools(name, code, email_domain)')
    .eq('id', session.id)
    .single();

  if (error || !data) return null;
  myProfile = data;
  return data;
}

function currentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
}

function fmtMonth(date) {
  return new Date(date).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}

function fmtPoints(value) {
  return Number(value || 0).toLocaleString();
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  const icon = type === 'success' ? 'check_circle' : type === 'error' ? 'error' : 'info';
  toast.innerHTML = `<span class="material-symbols-outlined icon icon-sm" aria-hidden="true">${icon}</span><span>${escapeHtml(message)}</span>`;
  container.appendChild(toast);
  window.setTimeout(() => toast.remove(), 4500);
}

function updateThemeIcons() {
  const dark = document.documentElement.dataset.theme !== 'light';
  document.querySelectorAll('[data-theme-icon]').forEach(icon => {
    icon.textContent = dark ? 'light_mode' : 'dark_mode';
  });
  document.querySelectorAll('[data-theme-toggle]').forEach(button => {
    button.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    button.setAttribute('title', dark ? 'Switch to light theme' : 'Switch to dark theme');
  });
}

function applyTheme(theme, persist = true) {
  const next = theme === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'light' ? '#FAF9F5' : '#191612');
  if (persist) localStorage.setItem('theme', next);
  updateThemeIcons();
}

function toggleTheme() {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (document.startViewTransition && !reduce) {
    document.startViewTransition(() => applyTheme(next));
  } else {
    applyTheme(next);
  }
}

function buildMobileNavigation(page) {
  const host = document.getElementById('mobile-nav');
  if (!host) return;
  const items = [
    { id: 'dashboard', href: 'dashboard.html', label: 'Overview', icon: 'dashboard' },
    { id: 'tasks', href: 'tasks.html', label: 'Goals', icon: 'task_alt' },
    { id: 'riddle', href: 'riddle.html', label: 'Riddle', icon: 'lightbulb' },
    { id: 'feedback', href: 'feedback.html', label: 'Feedback', icon: 'rate_review' }
  ];
  host.innerHTML = items.map(item => `<a href="${item.href}" data-nav="${item.id}"${page === item.id ? ' aria-current="page"' : ''}><span class="material-symbols-outlined icon" aria-hidden="true">${item.icon}</span><span>${item.label}</span></a>`).join('');
}

function initializeInterface() {
  applyTheme(localStorage.getItem('theme') || 'light', false);
  document.querySelectorAll('[data-theme-toggle]').forEach(button => {
    button.addEventListener('click', toggleTheme);
  });
  document.querySelectorAll('[data-logout]').forEach(button => {
    button.addEventListener('click', logout);
  });

  const page = document.body.dataset.page;
  buildMobileNavigation(page);
  document.querySelectorAll('[data-nav]').forEach(link => {
    if (link.dataset.nav === page) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  document.querySelectorAll('.material-symbols-outlined').forEach(icon => {
    icon.setAttribute('aria-hidden', 'true');
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeInterface, { once: true });
} else {
  initializeInterface();
}
