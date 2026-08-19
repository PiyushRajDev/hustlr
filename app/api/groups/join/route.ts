import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { getCurrentDbUser } from "@/lib/user";
import { joinGroupViaInviteCode } from "@/lib/groups";

export async function POST(req: NextRequest) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const dbUser = await getCurrentDbUser(clerkId);
    if (!dbUser) {
      return NextResponse.json({ error: "User record not found." }, { status: 404 });
    }

    if (!dbUser.leetcodeUsername) {
      return NextResponse.json(
        { error: "Please link your LeetCode username before joining a group." },
        { status: 400 }
      );
    }

    const { inviteCode } = await req.json();

    if (!inviteCode || typeof inviteCode !== "string" || !inviteCode.trim()) {
      return NextResponse.json({ error: "Invite code is required." }, { status: 400 });
    }

    const group = await joinGroupViaInviteCode(dbUser.id, inviteCode.trim());

    return NextResponse.json({
      success: true,
      message: "Successfully joined group!",
      groupId: group.id,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to join group." },
      { status: 400 }
    );
  }
}
