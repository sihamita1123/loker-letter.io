// Points and reward operations shared by student and volunteer pages.
async function calculatePointsSummary(studentId) {
  const [progressResult, contentResult, feedbackResult, rewardsResult] = await Promise.all([
    supabase.from('monthly_progress').select('points_claimed').eq('student_id', studentId),
    supabase.from('content_points').select('points_earned').eq('student_id', studentId),
    supabase.from('feedback').select('rating').eq('student_id', studentId),
    supabase.from('rewards').select('reward_type, fulfilled').eq('student_id', studentId)
  ]);
  const results = [progressResult, contentResult, feedbackResult, rewardsResult];
  const failed = results.find(result => result.error);
  if (failed) throw failed.error;

  const earned = (progressResult.data || []).reduce((sum, row) => sum + (row.points_claimed || 0), 0)
    + (contentResult.data || []).reduce((sum, row) => sum + (row.points_earned || 0), 0)
    + (feedbackResult.data || []).length * 2;
  const redeemed = (rewardsResult.data || []).reduce((sum, row) => {
    if (row.reward_type === 'voucher_50') return sum + 50;
    if (row.reward_type === 'certificate_100') return sum + 100;
    return sum;
  }, 0);
  return { earned, redeemed, available: Math.max(0, earned - redeemed), rewards: rewardsResult.data || [] };
}

async function calculateTotalPoints(studentId) {
  const summary = await calculatePointsSummary(studentId);
  return summary.available;
}

function checkRewardEligibility(totalPoints) {
  return {
    voucherUnlocked: totalPoints >= 50,
    certificateUnlocked: totalPoints >= 100,
    pointsToNextReward: totalPoints < 50 ? 50 - totalPoints : totalPoints < 100 ? 100 - totalPoints : 0
  };
}

async function claimReward(studentId, rewardType) {
  const costs = { voucher_50: 50, certificate_100: 100 };
  const cost = costs[rewardType];
  if (!cost) throw new Error('Unknown reward type.');

  const [summary, existingResult] = await Promise.all([
    calculatePointsSummary(studentId),
    supabase.from('rewards').select('id').eq('student_id', studentId).eq('reward_type', rewardType).limit(1)
  ]);
  if (existingResult.error) throw existingResult.error;
  if (existingResult.data && existingResult.data.length > 0) throw new Error('You have already claimed this reward.');
  if (summary.available < cost) throw new Error(`You need ${cost - summary.available} more points for this reward.`);

  const { error } = await supabase.from('rewards').insert({
    student_id: studentId,
    reward_type: rewardType,
    redeemed_at: new Date().toISOString(),
    fulfilled: false
  });
  if (error) throw error;
  return { success: true, rewardType };
}

async function fulfillReward(rewardId) {
  const { error } = await supabase.from('rewards').update({ fulfilled: true }).eq('id', rewardId);
  if (error) throw error;
  return { success: true };
}

async function getPendingRewards() {
  const { data, error } = await supabase
    .from('rewards')
    .select('*, profiles(full_name, locker_number)')
    .eq('fulfilled', false)
    .order('redeemed_at', { ascending: false });
  if (error) throw error;
  return data || [];
}
