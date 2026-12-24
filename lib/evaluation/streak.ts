interface DayResult {
  completed: boolean;
}

interface GroupDayResult extends DayResult {
  dailyChallenge: { groupId: string };
}

/**
 * Completed days in a row in one group, counted from its results, newest first.
 *
 * The stored `streakDay` is not used, because results saved before streaks were
 * tracked per group can include days from another group.
 */
export function countStreak(newestFirst: DayResult[]): number {
  const missed = newestFirst.findIndex((result) => !result.completed);
  return missed === -1 ? newestFirst.length : missed;
}

/** The longest streak a user currently has in any one group. */
export function bestCurrentStreak(newestFirst: GroupDayResult[]): number {
  const byGroup = new Map<string, DayResult[]>();
  for (const result of newestFirst) {
    const { groupId } = result.dailyChallenge;
    byGroup.set(groupId, [...(byGroup.get(groupId) ?? []), result]);
  }
  return Math.max(0, ...[...byGroup.values()].map(countStreak));
}
