// ============================================================================
// Locker Letters — Supabase Client Configuration
// ============================================================================
// STEP FOR TEACHER: Replace the two values below with your own Supabase
// Project URL and anon (public) key. Find them in Supabase Dashboard →
// Project Settings → API.
//
// You do NOT need a backend server. This static site talks directly to Supabase
// using Row Level Security (RLS) to keep student data private.
// ============================================================================

const SUPABASE_URL = 'https://tfxwgtowpgvsdbqhauwo.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_AqE63N8vJSEgTlLt66Lr2w_P7ZZjt3U';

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
