import { auth } from "@clerk/nextjs/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import JoinGroupConfirmButton from "@/components/JoinGroupConfirmButton";
import { Users, Target, ShieldCheck, Flame, ArrowLeft } from "lucide-react";

interface JoinPageProps {
  params: Promise<{ inviteCode: string }>;
}

export default async function JoinGroupByLinkPage({ params }: JoinPageProps) {
  const { inviteCode } = await params;
  const { userId: clerkId } = await auth();

  const cleanCode = inviteCode.trim().toUpperCase();

  const group = await prisma.group.findUnique({
    where: { inviteCode: cleanCode },
    include: {
      members: {
        include: {
          user: true,
        },
      },
    },
  });

  if (!group) {
    notFound();
  }

  return (
    <div className="max-w-lg mx-auto py-12 space-y-6">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 text-xs font-semibold text-gray-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </Link>

      <div className="glass-card p-8 rounded-3xl border-emerald-500/20 text-center space-y-6 shadow-2xl">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-500 to-green-400 text-gray-950 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
          <Users className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            Invite Code: {group.inviteCode}
          </div>
          <h1 className="text-3xl font-extrabold text-white">Join "{group.name}"</h1>
          <p className="text-sm text-gray-400">
            You've been invited to join this LeetCode accountability group.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-left space-y-3 text-xs">
          <div className="flex items-center justify-between text-gray-300">
            <span className="flex items-center gap-1.5">
              <Target className="w-4 h-4 text-emerald-400" /> Daily Target:
            </span>
            <strong className="text-white font-semibold">
              {group.defaultEasyRequired} Easy + {group.defaultMediumRequired} Medium
            </strong>
          </div>
          <div className="flex items-center justify-between text-gray-300">
            <span className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-emerald-400" /> Active Members:
            </span>
            <strong className="text-white font-semibold">{group.members.length} Member(s)</strong>
          </div>
        </div>

        {!clerkId ? (
          <Link
            href="/sign-in"
            className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 font-bold text-gray-950 hover:from-emerald-400 hover:to-green-500 transition-all flex items-center justify-center gap-2 text-base shadow-lg shadow-emerald-500/20"
          >
            Sign In to Join Group
          </Link>
        ) : (
          <JoinGroupConfirmButton inviteCode={group.inviteCode} />
        )}
      </div>
    </div>
  );
}
