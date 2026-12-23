export interface SolvedCounts {
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
}

export interface DayScore {
  completed: boolean;
  easyDelta: number;
  mediumDelta: number;
  hardDelta: number;
  streakDay: number;
  pointsAwarded: number;
}

const MISSED_DAY_PENALTY = 20;
const WEEKLY_STREAK_BONUS = 20;

/**
 * Scores one day in one group from the change in solved counts.
 *
 * @param previousStreak The streak in this group after yesterday's result.
 */
export function scoreDay(
  today: SolvedCounts,
  yesterday: SolvedCounts,
  target: { easyRequired: number; mediumRequired: number },
  previousStreak: number
): DayScore {
  // LeetCode occasionally reports a lower count for a while.
  const gained = (now: number, before: number) => Math.max(0, now - before);
  const easyDelta = gained(today.easySolved, yesterday.easySolved);
  const mediumDelta = gained(today.mediumSolved, yesterday.mediumSolved);
  const hardDelta = gained(today.hardSolved, yesterday.hardSolved);

  const completed =
    easyDelta >= target.easyRequired && mediumDelta >= target.mediumRequired;
  const streakDay = completed ? previousStreak + 1 : 0;

  let pointsAwarded = easyDelta * 10 + mediumDelta * 20 + hardDelta * 40;
  if (!completed) pointsAwarded -= MISSED_DAY_PENALTY;
  else if (streakDay % 7 === 0) pointsAwarded += WEEKLY_STREAK_BONUS;

  return { completed, easyDelta, mediumDelta, hardDelta, streakDay, pointsAwarded };
}
