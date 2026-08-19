import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { getCurrentDbUser } from "@/lib/user";
import { createGroup } from "@/lib/groups";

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
        { error: "Please link your LeetCode username before creating a group." },
        { status: 400 }
      );
    }

    const { name, defaultEasyRequired, defaultMediumRequired } = await req.json();

    if (!name || typeof name !== "string" || !name.trim()) {
      return NextResponse.json({ error: "Group name is required." }, { status: 400 });
    }

    const easy = Math.max(0, parseInt(defaultEasyRequired) || 1);
    const medium = Math.max(0, parseInt(defaultMediumRequired) || 1);

    const group = await createGroup(dbUser.id, name.trim(), easy, medium);

    return NextResponse.json({
      success: true,
      message: "Group created successfully!",
      group,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to create group." },
      { status: 400 }
    );
  }
}
