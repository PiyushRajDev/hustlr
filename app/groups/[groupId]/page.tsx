import { auth } from "@clerk/nextjs/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { getGroupLeaderboard } from "@/lib/groups";
import CopyInviteButton from "@/components/CopyInviteButton";
import { Trophy, Flame, Target, ArrowLeft, CheckCircle2, Clock, ShieldAlert, Award } from "lucide-react";

interface GroupPageProps {
  params: Promise<{ groupId: string }>;
}

export default async function GroupDetailPage({ params }: GroupPageProps) {
  const { groupId } = await params;
  const { userId: clerkId } = await auth();

  if (!clerkId) {
    redirect("/sign-in");
  }

  const groupData = await getGroupLeaderboard(groupId);

  // Same response either way, so this page does not reveal which groups exist.
  const isMember = groupData?.group.members.some((m) => m.user.clerkId === clerkId);
  if (!groupData || !isMember) {
    notFound();
  }

  const { group, todayChallenge, leaderboard } = groupData;

  const easyReq = todayChallenge?.easyRequired ?? group.defaultEasyRequired;
  const mediumReq = todayChallenge?.mediumRequired ?? group.defaultMediumRequired;

  return (
    <div className="space-y-8 pb-12">
      {/* Back Button */}
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 text-xs font-semibold text-gray-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </Link>

      {/* Group Header Banner */}
      <div className="glass-card p-6 md:p-8 rounded-3xl border-white/10 space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-2">
              <Target className="w-4 h-4" />
              Accountability Group
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold text-white">{group.name}</h1>
          </div>

          <div className="flex items-center gap-3">
            <CopyInviteButton inviteCode={group.inviteCode} />
          </div>
        </div>

        {/* Daily Target Details Card */}
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-wrap items-center justify-between gap-4 text-sm">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-gray-400 font-medium">Today's DSA Target</div>
              <div className="font-bold text-white">
                {easyReq} Easy + {mediumReq} Medium Problem(s)
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-400">
            <Clock className="w-4 h-4 text-emerald-400" />
            <span>Daily Evaluation Deadline: <strong className="text-white">23:59 IST</strong></span>
          </div>
        </div>
      </div>

      {/* Group Leaderboard Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            Group Leaderboard
          </h2>
          <span className="text-xs text-gray-400">{leaderboard.length} Member(s)</span>
        </div>

        <div className="glass-card rounded-3xl border-white/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-white/5 border-b border-white/10 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                <tr>
                  <th className="py-4 px-6">Rank</th>
                  <th className="py-4 px-6">Member</th>
                  <th className="py-4 px-6">Today's Status</th>
                  <th className="py-4 px-6 text-center">Current Streak</th>
                  <th className="py-4 px-6 text-center">Total Points</th>
                  <th className="py-4 px-6 text-right">Solved (E/M/H)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-medium">
                {leaderboard.map((member, index) => {
                  const rank = index + 1;
                  const isTop3 = rank <= 3;
                  const medalColors = [
                    "text-amber-400 bg-amber-400/10 border-amber-400/20",
                    "text-gray-300 bg-gray-300/10 border-gray-300/20",
                    "text-amber-600 bg-amber-600/10 border-amber-600/20",
                  ];

                  return (
                    <tr key={member.userId} className="hover:bg-white/5 transition-colors">
                      {/* Rank */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border ${
                              isTop3 ? medalColors[rank - 1] : "text-gray-400 border-white/10"
                            }`}
                          >
                            {rank}
                          </span>
                        </div>
                      </td>

                      {/* Member Handle */}
                      <td className="py-4 px-6">
                        <div>
                          <div className="font-bold text-white">{member.name}</div>
                          <a
                            href={`https://leetcode.com/${member.leetcodeUsername}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-emerald-400 hover:underline font-mono"
                          >
                            @{member.leetcodeUsername}
                          </a>
                        </div>
                      </td>

                      {/* Today's Status Badge */}
                      <td className="py-4 px-6">
                        {member.todayCompleted ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 glow-green">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Completed
                          </span>
                        ) : member.todayResult && !member.todayResult.completed ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/20 glow-red">
                            <ShieldAlert className="w-3.5 h-3.5" />
                            Missed Target
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/20">
                            <Clock className="w-3.5 h-3.5 text-amber-400" />
                            In Progress
                          </span>
                        )}
                      </td>

                      {/* Streak */}
                      <td className="py-4 px-6 text-center">
                        <div className="inline-flex items-center gap-1 font-bold text-amber-400">
                          <Flame className="w-4 h-4 fill-amber-400" />
                          <span>{member.currentStreak} d</span>
                        </div>
                      </td>

                      {/* Total Points */}
                      <td className="py-4 px-6 text-center font-extrabold text-white text-base">
                        {member.totalPoints}
                      </td>

                      {/* Solved Counts */}
                      <td className="py-4 px-6 text-right font-mono text-xs text-gray-300">
                        <span className="text-emerald-400 font-bold">{member.easySolved}</span> /{" "}
                        <span className="text-amber-400 font-bold">{member.mediumSolved}</span> /{" "}
                        <span className="text-red-400 font-bold">{member.hardSolved}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
