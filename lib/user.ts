import { prisma } from "./prisma";
import { getLeetcodeService } from "./leetcode";

export async function getCurrentDbUser(clerkId: string) {
  return await prisma.user.findUnique({
    where: { clerkId },
    include: {
      memberships: {
        include: {
          group: true,
        },
      },
    },
  });
}

export async function upsertClerkUser(clerkId: string, email?: string, name?: string) {
  const existing = await getCurrentDbUser(clerkId);
  if (existing) return existing;

  await prisma.user.create({
    data: {
      clerkId,
      email: email ?? null,
      name: name ?? null,
      leetcodeUsername: "", // Set during onboarding
    },
  });

  const created = await getCurrentDbUser(clerkId);
  if (!created) throw new Error("Failed to create user");
  return created;
}

export async function verifyAndSetLeetcodeUsername(userId: string, username: string) {
  const cleanUsername = username.trim();
  if (!cleanUsername) throw new Error("LeetCode username cannot be empty.");

  const service = getLeetcodeService();
  
  // Attempt to fetch profile to verify username exists on LeetCode
  try {
    const data = await service.getUser(cleanUsername);
    if (!data || !data.profile) {
      throw new Error("Invalid LeetCode username or profile not found.");
    }
  } catch (err: any) {
    throw new Error(`Failed to verify LeetCode username: ${err?.message || "User not found"}`);
  }

  return await prisma.user.update({
    where: { id: userId },
    data: { leetcodeUsername: cleanUsername },
  });
}
