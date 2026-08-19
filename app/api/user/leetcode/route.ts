import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { getCurrentDbUser, verifyAndSetLeetcodeUsername } from "@/lib/user";

export async function POST(req: NextRequest) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { username } = await req.json();
    if (!username || typeof username !== "string") {
      return NextResponse.json({ error: "LeetCode username is required." }, { status: 400 });
    }

    const dbUser = await getCurrentDbUser(clerkId);
    if (!dbUser) {
      return NextResponse.json({ error: "User record not found." }, { status: 404 });
    }

    const updated = await verifyAndSetLeetcodeUsername(dbUser.id, username);

    return NextResponse.json({
      success: true,
      message: "LeetCode handle successfully verified and linked!",
      user: updated,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to verify LeetCode handle." },
      { status: 400 }
    );
  }
}
