// ============================================================================
// Locker Letters — Supabase Client Configuration
// ============================================================================
// STEP FOR TEACHER: Replace the two values below with your own Supabase
// Project URL and anon (public) key. Find them in Supabase Dashboard →
// Project Settings → API. Full beginner walkthrough: SETUP_SUPABASE.md
//
// You do NOT need a backend server. This static site talks directly to Supabase
// using the policies in sql/setup.sql. Read the security note in
// SETUP_SUPABASE.md before entering real student data.
// ============================================================================

const SUPABASE_URL = 'https://rjmbqrjwdbbfohnippnz.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_jiA_NOuX6R4cpK2yFNAgDA_HMeHYL-K';

// Initialize Supabase client (available globally as `supabase`)
// The CDN script tag above already loads the supabase global; we assign to it here.
window.supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Helper: build the auth email from a locker number + school domain
function lockerToEmail(lockerNumber, domain) {
  return `${lockerNumber}@${domain}`;
}

// Helper: extract locker number from auth email
function emailToLocker(email) {
  return email.split('@')[0];
}

// Helper: format currency
function fmtPoints(n) {
  return n.toLocaleString();
}
