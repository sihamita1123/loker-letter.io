// Database-based student authentication used by the current static application.
async function hashPassword(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
}

async function getSchoolByCode(schoolCode) {
  let { data, error } = await supabase
    .from('schools')
    .select('id, name, code, email_domain')
    .eq('code', schoolCode)
    .single();
  if (error || !data) {
    const retry = await supabase.from('schools').select('id, name, code').eq('code', schoolCode).maybeSingle();
    if (retry.data) return { ...retry.data, email_domain: null };
  }
  if (error || !data) {
    if (error && (error.code === '42501' || /permission/i.test(error.message || ''))) {
      throw new Error('Your school database is not public yet. Run sql/fix_public_access.sql in Supabase (see SETUP_SUPABASE.md), then try again.');
    }
    throw new Error('School not found. Please select your school and try again.');
  }
  return data;
}

async function studentSignup(formData) {
  const { schoolCode, locker, name, email, password, language } = formData;
  const school = await getSchoolByCode(schoolCode);
  const lockerNumber = Number.parseInt(locker, 10);

  const { data: existing, error: lookupError } = await supabase
    .from('profiles')
    .select('locker_number')
    .eq('locker_number', lockerNumber)
    .eq('school_id', school.id)
    .limit(1);
  if (lookupError) throw lookupError;
  if (existing && existing.length > 0) {
    throw new Error('This locker number already belongs to someone at your school.');
  }

  const passwordHash = await hashPassword(password);
  const profileId = crypto.randomUUID();
  const { error } = await supabase.from('profiles').insert({
    id: profileId,
    locker_number: lockerNumber,
    school_id: school.id,
    full_name: name,
    email,
    password_hash: passwordHash,
    preferred_language: language
  });
  if (error) throw error;

  if (formData.createSession !== false) {
    setSession({
      id: profileId,
      locker_number: lockerNumber,
      full_name: name,
      school_id: school.id,
      preferred_language: language,
      email
    });
  }
  return { success: true, profileId };
}

async function studentLogin(locker, password, schoolCode) {
  if (!locker || !password) throw new Error('Please enter both locker number and password.');
  if (!/^\d{1,5}$/.test(locker)) throw new Error('Locker number must be 1–5 digits.');
  if (Number.parseInt(locker, 10) < 1 || Number.parseInt(locker, 10) > 8000) {
    throw new Error('Locker number must be between 1 and 8,000.');
  }
  if (password.length < 4) throw new Error('Password must be at least 4 characters.');
  if (!schoolCode) throw new Error('Please select your school.');

  const school = await getSchoolByCode(schoolCode);
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*, schools(name, code, email_domain)')
    .eq('locker_number', Number.parseInt(locker, 10))
    .eq('school_id', school.id)
    .single();

  if (error || !profile) throw new Error('Invalid locker number, school, or password.');
  const passwordHash = await hashPassword(password);
  if (profile.password_hash !== passwordHash) throw new Error('Invalid locker number, school, or password.');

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

function logout() {
  clearSession();
  window.location.href = 'index.html';
}
