import { prisma } from "../prisma";
import { getLeetcodeService } from "../leetcode";
import { getISTDateString, getPreviousISTDateString } from "../date";
import { getRandomRoast } from "../roasts";

export interface EvaluationSummary {
  todayStr: string;
  yesterdayStr: string;
  groupsProcessed: number;
  usersProcessed: number;
  snapshotsCreated: number;
  seedDaysSkipped: number;
  evaluatedResults: number;
  hits: number;
  misses: number;
  errors: string[];
}

export async function runDailyEvaluation(): Promise<EvaluationSummary> {
  const todayStr = getISTDateString();
  const yesterdayStr = getPreviousISTDateString(todayStr);

  const summary: EvaluationSummary = {
    todayStr,
    yesterdayStr,
    groupsProcessed: 0,
    usersProcessed: 0,
    snapshotsCreated: 0,
    seedDaysSkipped: 0,
    evaluatedResults: 0,
    hits: 0,
    misses: 0,
    errors: [],
  };

  const userService = getLeetcodeService();

  // 1. Fetch all groups and upsert today's DailyChallenge from group defaults
  const groups = await prisma.group.findMany({
    include: {
      members: {
        include: {
          user: true,
        },
      },
    },
  });

  summary.groupsProcessed = groups.length;

  for (const group of groups) {
    const deadline = new Date();
    deadline.setHours(23, 59, 59, 999);

    await prisma.dailyChallenge.upsert({
      where: {
        groupId_date: {
          groupId: group.id,
          date: todayStr,
        },
      },
      update: {},
      create: {
        groupId: group.id,
        date: todayStr,
        easyRequired: group.defaultEasyRequired,
        mediumRequired: group.defaultMediumRequired,
        deadline,
      },
    });
  }

  // 2. Fetch all unique users across all groups
  const allUsers = await prisma.user.findMany();
  summary.usersProcessed = allUsers.length;

  // Map to hold today's snapshot per userId
  const todaySnapshots = new Map<string, { easySolved: number; mediumSolved: number; hardSolved: number }>();

  for (const user of allUsers) {
    try {
      const leetcodeData = await userService.getUser(user.leetcodeUsername);
      if (leetcodeData && leetcodeData.difficultyStats) {
        const { easy, medium, hard } = leetcodeData.difficultyStats;

        await prisma.leetcodeSnapshot.upsert({
          where: {
            userId_date: {
              userId: user.id,
              date: todayStr,
            },
          },
          update: {
            easySolved: easy,
            mediumSolved: medium,
            hardSolved: hard,
          },
          create: {
            userId: user.id,
            date: todayStr,
            easySolved: easy,
            mediumSolved: medium,
            hardSolved: hard,
          },
        });

        todaySnapshots.set(user.id, { easySolved: easy, mediumSolved: medium, hardSolved: hard });
        summary.snapshotsCreated++;
      }
    } catch (err: any) {
      const errorMsg = `Failed to fetch snapshot for user ${user.leetcodeUsername} (${user.id}): ${err?.message || err}`;
      console.error(errorMsg);
      summary.errors.push(errorMsg);
    }
  }

  // 3. Evaluate results for each user in each group
  for (const group of groups) {
    const challenge = await prisma.dailyChallenge.findUnique({
      where: {
        groupId_date: {
          groupId: group.id,
          date: todayStr,
        },
      },
    });

    if (!challenge) continue;

    for (const member of group.members) {
      const user = member.user;
      const todaySnap = todaySnapshots.get(user.id) || await prisma.leetcodeSnapshot.findUnique({
        where: { userId_date: { userId: user.id, date: todayStr } },
      });

      if (!todaySnap) {
        summary.errors.push(`No today snapshot available for evaluation of user ${user.id}`);
        continue;
      }

      // Fetch yesterday's snapshot
      const yesterdaySnap = await prisma.leetcodeSnapshot.findUnique({
        where: {
          userId_date: {
            userId: user.id,
            date: yesterdayStr,
          },
        },
      });

      // Fix #3: Seed day rule -> Skip evaluation if no snapshot from yesterday exists
      if (!yesterdaySnap) {
        summary.seedDaysSkipped++;
        continue;
      }

      // Snapshot diffing
      const easyDelta = Math.max(0, todaySnap.easySolved - yesterdaySnap.easySolved);
      const mediumDelta = Math.max(0, todaySnap.mediumSolved - yesterdaySnap.mediumSolved);
      const hardDelta = Math.max(0, todaySnap.hardSolved - yesterdaySnap.hardSolved);

      const completed = easyDelta >= challenge.easyRequired && mediumDelta >= challenge.mediumRequired;

      const solvePoints = easyDelta * 10 + mediumDelta * 20 + hardDelta * 40;

      // Get latest previous challenge result for streak calculation (excluding today's challenge if re-running)
      const lastResult = await prisma.challengeResult.findFirst({
        where: {
          userId: user.id,
          dailyChallengeId: { not: challenge.id },
        },
        orderBy: { createdAt: "desc" },
      });

      const prevStreak = lastResult ? lastResult.streakDay : 0;

      let streakDay = 0;
      let pointsAwarded = 0;
      let roast: string | null = null;

      if (completed) {
        streakDay = prevStreak + 1;
        const streakBonus = streakDay % 7 === 0 ? 20 : 0;
        pointsAwarded = solvePoints + streakBonus;
        summary.hits++;
      } else {
        streakDay = 0;
        pointsAwarded = solvePoints - 20; // Penalty for missed day
        roast = getRandomRoast();
        summary.misses++;
      }

      await prisma.challengeResult.upsert({
        where: {
          userId_dailyChallengeId: {
            userId: user.id,
            dailyChallengeId: challenge.id,
          },
        },
        update: {
          completed,
          easyDelta,
          mediumDelta,
          hardDelta,
          streakDay,
          pointsAwarded,
          roast,
        },
        create: {
          userId: user.id,
          dailyChallengeId: challenge.id,
          completed,
          easyDelta,
          mediumDelta,
          hardDelta,
          streakDay,
          pointsAwarded,
          roast,
        },
      });

      summary.evaluatedResults++;
    }
  }

  return summary;
}
