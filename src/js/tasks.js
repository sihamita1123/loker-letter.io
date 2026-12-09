// ============================================================================
// Locker Letters — Tasks
// Monthly achievement tracking, story, riddle, and cooldown logic
// ============================================================================

// ------------------------------------------------------------
// Check 30-day cooldown for monthly task claims
// ============================================================================
async function checkCooldown(studentId, monthKey) {
  const { data: progress } = await supabase
    .from('monthly_progress')
    .select('claimed_at')
    .eq('student_id', studentId)
    .eq('month_date', monthKey)
    .maybeSingle();

  if (progress && progress.claimed_at) {
    const claimed = new Date(progress.claimed_at);
    const now = new Date();
    const diffDays = (now - claimed) / (1000 * 60 * 60 * 24);

    if (diffDays < 30) {
      return {
        canClaim: false,
        daysRemaining: Math.ceil(30 - diffDays)
      };
    }
  }

  return { canClaim: true, daysRemaining: 0 };
}

// ------------------------------------------------------------
// Submit monthly achievement & goal (12 pts)
// ============================================================================
async function submitMonthlyTask(studentId, monthKey, achievement, upcomingGoal) {
  const cooldown = await checkCooldown(studentId, monthKey);

  if (!cooldown.canClaim) {
    throw new Error(`Cooldown active. Next claim in ${cooldown.daysRemaining} day(s).`);
  }

  const { error } = await supabase
    .from('monthly_progress')
    .upsert({
      student_id: studentId,
      month_date: monthKey,
      achievement: achievement,
      upcoming_goal: upcomingGoal,
      points_claimed: 12,
      claimed_at: new Date().toISOString()
    }, { onConflict: 'student_id, month_date' });

  if (error) throw error;

  return { pointsEarned: 12 };
}

// ------------------------------------------------------------
// Claim Story of the Day points (+2 pts)
// ============================================================================
async function claimStoryPoints(studentId, monthKey) {
  const { error } = await supabase
    .from('content_points')
    .upsert({
      student_id: studentId,
      month_date: monthKey,
      activity_type: 'story',
      points_earned: 2
    }, { onConflict: 'student_id, month_date, activity_type' });

  if (error) throw error;

  return { pointsEarned: 2 };
}

// ------------------------------------------------------------
// Submit 2-Minute Riddle Challenge (+6 pts)
// ============================================================================
async function submitRiddle(studentId, monthKey, answer, correctAnswer) {
  const isCorrect = answer.toLowerCase() === correctAnswer.toLowerCase();

  const { error } = await supabase
    .from('content_points')
    .upsert({
      student_id: studentId,
      month_date: monthKey,
      activity_type: 'riddle',
      points_earned: isCorrect ? 6 : 0
    }, { onConflict: 'student_id, month_date, activity_type' });

  if (error) throw error;

  return {
    pointsEarned: isCorrect ? 6 : 0,
    correct: isCorrect,
    correctAnswer: correctAnswer
  };
}

// ------------------------------------------------------------
// Riddle bank
// ============================================================================
const RIDDLES = [
  { q: "I have keys but no locks. I have space but no room. You can enter, but never leave. What am I?", a: "keyboard" },
  { q: "The more you take, the more you leave behind. What am I?", a: "footsteps" },
  { q: "What has to be broken before you can use it?", a: "egg" },
  { q: "I am full of holes but can still hold water. What am I?", a: "sponge" },
  { q: "What gets wetter the more it dries?", a: "towel" }
];

function getRandomRiddle() {
  return RIDDLES[Math.floor(Math.random() * RIDDLES.length)];
}
