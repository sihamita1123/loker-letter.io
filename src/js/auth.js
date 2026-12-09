// ============================================================================
// Locker Letters — Authentication (Supabase Auth)
// Handles signup, login, logout, and session management
// ============================================================================

// ------------------------------------------------------------
// Password hashing (SHA-256)
// ============================================================================
async function hashPassword(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hash = await crypto.subtle.digest('SHA-256', data);
  const array = Array.from(new Uint8Array(hash));
  return array.map(b => b.toString(16).padStart(2, '0')).join('');
}

// ------------------------------------------------------------
// Student Sign Up — database-based authentication
// No email confirmation required for MVP
// ============================================================================
async function studentSignup(formData) {
  const { schoolCode, locker, name, email, password, language } = formData;

  // Validate locker uniqueness server-side
  const { data: existing } = await supabase
    .from('profiles')
    .select('locker_number')
    .eq('locker_number', parseInt(locker))
    .eq('school_id', parseInt(schoolCode.split('-')[1] || 1))
    .limit(1);

  if (existing && existing.length > 0) {
    throw new Error('This locker number already belongs to someone at your school.');
  }

  // Hash the password client-side
  const passwordHash = await hashPassword(password);

  // Generate a random UUID for the profile id (no Supabase Auth needed)
  const profileId = crypto.randomUUID();

  // Create profile row directly in database
  const { error: pErr } = await supabase
    .from('profiles')
    .insert({
      id: profileId,
      locker_number: parseInt(locker),
      school_id: parseInt(schoolCode),
      full_name: name,
      email: email,
      password_hash: passwordHash,
      preferred_language: language
    });

  if (pErr) throw pErr;

  // Store session locally
  setSession({
    id: profileId,
    locker_number: parseInt(locker),
    full_name: name,
    school_id: parseInt(schoolCode),
    preferred_language: language,
    email: email
  });

  return { success: true };
}

// ------------------------------------------------------------
// Student Login — database-based authentication
// ============================================================================
async function studentLogin(locker, password) {
  if (!locker || !password) {
    throw new Error('Please enter both locker number and password.');
  }
  if (!/^\d{1,5}$/.test(locker)) {
    throw new Error('Locker number must be 1–5 digits.');
  }
  if (password.length < 4) {
    throw new Error('Password must be at least 4 characters.');
  }

  // Hash the password the same way as signup
  const passwordHash = await hashPassword(password);

  // Look up the profile by locker number and verify password hash
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*, schools(name, code, email_domain)')
    .eq('locker_number', parseInt(locker))
    .eq('password_hash', passwordHash)
    .single();

  if (error || !profile) {
    throw new Error('Invalid locker number or password.');
  }

  // Store session locally
  setSession({
    id: profile.id,
    locker_number: profile.locker_number,
    full_name: profile.full_name,
    school_id: profile.school_id,
    preferred_language: profile.preferred_language,
    email: profile.email
  });

  return profile;
}

// ------------------------------------------------------------
// Logout
// ============================================================================
function logout() {
  clearSession();
  window.location.href = 'index.html';
}
