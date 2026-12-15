// Monthly achievement, story, and riddle operations.
async function recordStudentActivity(studentId, activityType, monthKey) {
  if (!studentId || !activityType) return;
  try {
    await supabase.from('activity_events').insert({
      student_id: studentId,
      activity_type: activityType,
      month_date: monthKey || currentMonthKey()
    });
  } catch (error) {
    // Activity table may not exist until the setup SQL is run; never block the task itself.
  }
}
async function checkCooldown(studentId, monthKey) {
  const { data: progress, error } = await supabase
    .from('monthly_progress')
    .select('claimed_at')
    .eq('student_id', studentId)
    .eq('month_date', monthKey)
    .maybeSingle();
  if (error) throw error;

  if (progress && progress.claimed_at) {
    const claimed = new Date(progress.claimed_at);
    const diffDays = (Date.now() - claimed.getTime()) / 86400000;
    if (diffDays < 30) {
      return { canClaim: false, daysRemaining: Math.ceil(30 - diffDays) };
    }
  }
  return { canClaim: true, daysRemaining: 0 };
}

async function submitMonthlyTask(studentId, monthKey, achievement, upcomingGoal) {
  const cooldown = await checkCooldown(studentId, monthKey);
  if (!cooldown.canClaim) {
    throw new Error(`Cooldown active. Next claim in ${cooldown.daysRemaining} day(s).`);
  }

  const { error } = await supabase.from('monthly_progress').upsert({
    student_id: studentId,
    month_date: monthKey,
    achievement,
    upcoming_goal: upcomingGoal,
    points_claimed: 12,
    claimed_at: new Date().toISOString()
  }, { onConflict: 'student_id, month_date' });
  if (error) throw error;
  recordStudentActivity(studentId, 'goal_completed', monthKey);
  return { pointsEarned: 12 };
}

async function claimStoryPoints(studentId, monthKey) {
  const { error } = await supabase.from('content_points').upsert({
    student_id: studentId,
    month_date: monthKey,
    activity_type: 'story',
    points_earned: 2
  }, { onConflict: 'student_id, month_date, activity_type' });
  if (error) throw error;
  recordStudentActivity(studentId, 'story_completed', monthKey);
  return { pointsEarned: 2 };
}

async function submitRiddle(studentId, monthKey, answer, correctAnswer) {
  const isCorrect = answer.trim().toLowerCase() === correctAnswer.trim().toLowerCase();
  const { error } = await supabase.from('content_points').upsert({
    student_id: studentId,
    month_date: monthKey,
    activity_type: 'riddle',
    points_earned: isCorrect ? 6 : 0
  }, { onConflict: 'student_id, month_date, activity_type' });
  if (error) throw error;
  recordStudentActivity(studentId, isCorrect ? 'riddle_correct' : 'riddle_wrong', monthKey);
  return { pointsEarned: isCorrect ? 6 : 0, correct: isCorrect, correctAnswer };
}

const RIDDLE_BANK = [
  { q: 'I have keys but no locks. I have space but no room. You can enter, but never leave. What am I?', a: 'keyboard' },
  { q: 'The more you take, the more you leave behind. What am I?', a: 'footsteps' },
  { q: 'What has to be broken before you can use it?', a: 'egg' },
  { q: 'I am full of holes but can still hold water. What am I?', a: 'sponge' },
  { q: 'What gets wetter the more it dries?', a: 'towel' }
];

function getRandomRiddle() {
  return RIDDLE_BANK[Math.floor(Math.random() * RIDDLE_BANK.length)];
}
