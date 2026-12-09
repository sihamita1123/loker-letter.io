// ============================================================================
// Locker Letters — Shared Utilities
// Database-based authentication (no Supabase Auth email confirmation needed)
// ============================================================================

// Profanity filter used across name, review, achievement, and goal fields
const BAD_WORDS = [
  'cuss','damn','hell','shit','fuck','bitch','ass','bastard','crap','piss',
  'dick','pussy','cock','slut','whore','nigger','nigga','faggot','tranny',
  'retard','idiot','stupid'
];

function containsProfanity(text) {
  if (!text) return false;
  const lower = text.toLowerCase();
  return BAD_WORDS.some(w => lower.includes(w));
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function showAlert(msg, type = 'error') {
  const box = document.getElementById('alert-box');
  if (!box) return;
  box.innerHTML = `<div class="alert ${type} show">${escapeHtml(msg)}</div>`;
  setTimeout(() => { if (box) box.innerHTML = ''; }, 5000);
}

function setLoader(show) {
  const el = document.getElementById('loader');
  if (el) el.classList.toggle('show', show);
}

// ------------------------------------------------------------
// Database-based session management
// ------------------------------------------------------------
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

// Ensure user is authenticated; redirect to login if not
async function requireAuth() {
  const user = getSession();
  if (!user) {
    window.location.href = 'login.html';
    return null;
  }
  return user;
}

// Get the current logged-in profile from session + database
async function getMyProfile() {
  const session = getSession();
  if (!session) return null;

  // Verify the session is still valid by checking the database
  const { data, error } = await supabase
    .from('profiles')
    .select('*, schools(name, code, email_domain)')
    .eq('id', session.id)
    .single();

  if (error || !data) return null;
  return data;
}

// Format date as "Month YYYY"
function fmtMonth(date) {
  return new Date(date).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}

// Get first day of current month
function currentMonthKey() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
}
