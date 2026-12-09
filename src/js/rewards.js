// ============================================================================
// Locker Letters — Rewards
// Reward redemption logic (50 pts = voucher, 100 pts = certificate)
// ============================================================================

// ------------------------------------------------------------
// Calculate total points for a student
// ============================================================================
async function calculateTotalPoints(studentId) {
  const monthKey = new Date().toISOString().slice(0, 7) + '-01';

  // Monthly progress points
  const { data: progress } = await supabase
    .from('monthly_progress')
    .select('points_claimed')
    .eq('student_id', studentId);

  // Content points (riddle, story, trivia)
  const { data: content } = await supabase
    .from('content_points')
    .select('points_earned')
    .eq('student_id', studentId);

  // Feedback points
  const { data: feedback } = await supabase
    .from('feedback')
    .select('rating')
    .eq('student_id', studentId);

  let total = 0;
  if (progress) progress.forEach(p => total += p.points_claimed || 0);
  if (content) content.forEach(c => total += c.points_earned || 0);
  if (feedback) total += feedback.length * 2; // 2 pts per feedback

  return total;
}

// ------------------------------------------------------------
// Check reward eligibility
// ============================================================================
function checkRewardEligibility(totalPoints) {
  const voucherUnlocked = totalPoints >= 50;
  const certificateUnlocked = totalPoints >= 100;

  return {
    voucherUnlocked,
    certificateUnlocked,
    pointsToNextReward: voucherUnlocked ? (totalPoints % 50 === 0 ? 0 : 50 - (totalPoints % 50)) : 50 - (totalPoints % 50)
  };
}

// ------------------------------------------------------------
// Claim a reward
// ============================================================================
async function claimReward(studentId, rewardType) {
  const totalPoints = await calculateTotalPoints(studentId);

  if (rewardType === 'voucher_50' && totalPoints < 50) {
    throw new Error('Not enough points for this reward.');
  }
  if (rewardType === 'certificate_100' && totalPoints < 100) {
    throw new Error('Not enough points for this reward.');
  }

  const { error } = await supabase
    .from('rewards')
    .insert({
      student_id: studentId,
      reward_type: rewardType,
      redeemed_at: new Date().toISOString(),
      fulfilled: false
    });

  if (error) throw error;

  return { success: true, rewardType };
}

// ------------------------------------------------------------
// Mark reward as fulfilled (volunteer/staff action)
// ============================================================================
async function fulfillReward(rewardId) {
  const { error } = await supabase
    .from('rewards')
    .update({ fulfilled: true })
    .eq('id', rewardId);

  if (error) throw error;

  return { success: true };
}

// ------------------------------------------------------------
// Get pending rewards for volunteer approval
// ============================================================================
async function getPendingRewards() {
  const { data: rewards, error } = await supabase
    .from('rewards')
    .select('*, profiles(full_name, locker_number)')
    .eq('fulfilled', false)
    .order('redeemed_at', { ascending: false });

  if (error) throw error;
  return rewards || [];
}
