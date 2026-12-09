// ============================================================================
// Locker Letters — Navigation
// Page routing, session checks, and UI helpers
// ============================================================================

// ------------------------------------------------------------
// Check if user is authenticated
// Redirects to login if not
// ============================================================================
async function requireAuth() {
  const user = getSession();
  if (!user) {
    window.location.href = 'login.html';
    return null;
  }
  return user;
}

// ------------------------------------------------------------
// Get current session from localStorage
// ============================================================================
function getSession() {
  const raw = localStorage.getItem('ll_session');
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

// ------------------------------------------------------------
// Set session in localStorage
// ============================================================================
function setSession(user) {
  localStorage.setItem('ll_session', JSON.stringify(user));
}

// ------------------------------------------------------------
// Clear session (logout)
// ============================================================================
function clearSession() {
  localStorage.removeItem('ll_session');
}

// ------------------------------------------------------------
// Get current user profile from database
// ============================================================================
async function getMyProfile() {
  const session = getSession();
  if (!session) return null;

  const { data, error } = await supabase
    .from('profiles')
    .select('*, schools(name, code, email_domain)')
    .eq('id', session.id)
    .single();

  if (error || !data) return null;
  return data;
}

// ------------------------------------------------------------
// Get current month key (YYYY-MM-01)
// ============================================================================
function currentMonthKey() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
}

// ------------------------------------------------------------
// Format date as "Month YYYY"
// ============================================================================
function fmtMonth(date) {
  return new Date(date).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}

// ------------------------------------------------------------
// Format points with comma separators
// ============================================================================
function fmtPoints(n) {
  return n.toLocaleString();
}

// ------------------------------------------------------------
// Escape HTML to prevent XSS
// ============================================================================
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ------------------------------------------------------------
// Show alert message
// ============================================================================
function showAlert(msg, type = 'error') {
  const box = document.getElementById('alert-box');
  if (!box) return;
  box.innerHTML = `<div class="alert ${type} show">${escapeHtml(msg)}</div>`;
  setTimeout(() => { if (box) box.innerHTML = ''; }, 5000);
}

// ------------------------------------------------------------
// Show/hide loading overlay
// ============================================================================
function setLoader(show) {
  const el = document.getElementById('loader');
  if (el) el.classList.toggle('show', show);
}

// ------------------------------------------------------------
// Profanity filter — blocks inappropriate words
// Used in name, review, achievement, and goal fields
// ============================================================================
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
