import { prisma } from "./prisma";
import { getISTDateString } from "./date";

function generateInviteCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "HUSTLE-";
  for (let i = 0; i < 5; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export async function createGroup(
  userId: string,
  name: string,
  defaultEasyRequired: number = 1,
  defaultMediumRequired: number = 1
) {
  let inviteCode = generateInviteCode();
  // Ensure uniqueness
  while (await prisma.group.findUnique({ where: { inviteCode } })) {
    inviteCode = generateInviteCode();
  }

  const group = await prisma.group.create({
    data: {
      name,
      inviteCode,
      createdByUserId: userId,
      defaultEasyRequired,
      defaultMediumRequired,
      members: {
        create: {
          userId,
        },
      },
    },
    include: {
      members: true,
    },
  });

  return group;
}

export async function joinGroupViaInviteCode(userId: string, inviteCode: string) {
  const cleanCode = inviteCode.trim().toUpperCase();
  const group = await prisma.group.findUnique({
    where: { inviteCode: cleanCode },
  });

  if (!group) {
    throw new Error("Invalid invite code. Group not found.");
  }

  const existingMember = await prisma.groupMember.findUnique({
    where: {
      userId_groupId: {
        userId,
        groupId: group.id,
      },
    },
  });

  if (existingMember) {
    return group; // Already a member
  }

  await prisma.groupMember.create({
    data: {
      userId,
      groupId: group.id,
    },
  });

  return group;
}

export async function getGroupLeaderboard(groupId: string) {
  const todayStr = getISTDateString();

  const group = await prisma.group.findUnique({
    where: { id: groupId },
    include: {
      members: {
        include: {
          user: {
            include: {
              // Only this group's results, so points from other groups don't count.
              results: {
                where: { dailyChallenge: { groupId } },
                include: {
                  dailyChallenge: true,
                },
                orderBy: {
                  dailyChallenge: { date: "desc" },
                },
              },
              snapshots: {
                orderBy: {
                  date: "desc",
                },
                take: 1,
              },
            },
          },
        },
      },
      challenges: {
        where: { date: todayStr },
      },
    },
  });

  if (!group) return null;

  const todayChallenge = group.challenges[0] ?? null;

  const memberStats = group.members.map((member) => {
    const user = member.user;
    const totalPoints = user.results.reduce((sum: number, r: { pointsAwarded: number }) => sum + r.pointsAwarded, 0);
    const latestResult = user.results[0];
    const currentStreak = latestResult ? latestResult.streakDay : 0;
    const latestSnapshot = user.snapshots[0];

    const todayResult = user.results.find(
      (r: { dailyChallengeId: string }) => todayChallenge && r.dailyChallengeId === todayChallenge.id
    );

    return {
      userId: user.id,
      name: user.name || user.leetcodeUsername || "Anonymous",
      leetcodeUsername: user.leetcodeUsername,
      totalPoints,
      currentStreak,
      todayCompleted: todayResult ? todayResult.completed : false,
      easySolved: latestSnapshot ? latestSnapshot.easySolved : 0,
      mediumSolved: latestSnapshot ? latestSnapshot.mediumSolved : 0,
      hardSolved: latestSnapshot ? latestSnapshot.hardSolved : 0,
      todayResult,
    };
  });

  // Sort leaderboard by Total Points desc, then Current Streak desc
  memberStats.sort((a, b) => b.totalPoints - a.totalPoints || b.currentStreak - a.currentStreak);

  return {
    group,
    todayChallenge,
    leaderboard: memberStats,
  };
}
