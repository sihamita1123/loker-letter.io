// Shared content and presentation utilities.
const BAD_WORDS = [
  'cuss','damn','hell','shit','fuck','bitch','ass','bastard','crap','piss',
  'dick','pussy','cock','slut','whore','nigger','nigga','faggot','tranny',
  'retard','idiot','stupid'
];

function containsProfanity(text) {
  if (!text) return false;
  const lower = text.toLowerCase();
  return BAD_WORDS.some(word => lower.includes(word));
}

function escapeHtml(value) {
  const div = document.createElement('div');
  div.textContent = value == null ? '' : String(value);
  return div.innerHTML;
}

function showAlert(message, type = 'error') {
  const box = document.getElementById('alert-box');
  if (!box) return;
  const icon = type === 'success' ? 'check_circle' : type === 'info' ? 'info' : 'error';
  box.innerHTML = `<div class="alert ${type} show" role="${type === 'error' ? 'alert' : 'status'}"><span class="material-symbols-outlined icon icon-sm" aria-hidden="true">${icon}</span><span>${escapeHtml(message)}</span></div>`;
  window.clearTimeout(showAlert.timeoutId);
  showAlert.timeoutId = window.setTimeout(() => {
    if (box) box.innerHTML = '';
  }, 5000);
}

function setLoader(show) {
  const loader = document.getElementById('loader');
  if (loader) {
    loader.classList.toggle('show', show);
    loader.setAttribute('aria-hidden', String(!show));
  }
  document.body.setAttribute('aria-busy', String(show));
}
