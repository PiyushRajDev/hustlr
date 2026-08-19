import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { upsertClerkUser, getCurrentDbUser } from "@/lib/user";
import { prisma } from "@/lib/prisma";
import CreateGroupModal from "@/components/CreateGroupModal";
import JoinGroupModal from "@/components/JoinGroupModal";
import ManualEvaluationButton from "@/components/ManualEvaluationButton";
import { Flame, Trophy, Users, ShieldAlert, ArrowRight, Target, AlertTriangle, ExternalLink } from "lucide-react";

export default async function DashboardPage() {
  const { userId: clerkId } = await auth();
  const user = await currentUser();

  if (!clerkId || !user) {
    redirect("/sign-in");
  }

  const primaryEmail = user.emailAddresses[0]?.emailAddress;
  const fullName = `${user.firstName || ""} ${user.lastName || ""}`.trim();

  let dbUser = await getCurrentDbUser(clerkId);
  if (!dbUser) {
    dbUser = await upsertClerkUser(clerkId, primaryEmail, fullName);
  }

  // Calculate total points and current streak
  const userResults = await prisma.challengeResult.findMany({
    where: { userId: dbUser.id },
    orderBy: { createdAt: "desc" },
  });

  const totalPoints = userResults.reduce((sum, r) => sum + r.pointsAwarded, 0);
  const currentStreak = userResults[0]?.streakDay ?? 0;

  const groups = dbUser.memberships.map((m) => m.group);

  return (
    <div className="space-y-8 pb-12">
      {/* Missing LeetCode Username Banner */}
      {!dbUser.leetcodeUsername && (
        <div className="p-5 rounded-2xl glass-card border-amber-500/30 bg-amber-500/10 text-amber-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-amber-400 flex-shrink-0" />
            <div>
              <h3 className="font-bold text-white text-base">Link your LeetCode handle!</h3>
              <p className="text-xs text-amber-200/80">
                You haven't linked your LeetCode username yet. Add it now to start tracking your daily DSA progress.
              </p>
            </div>
          </div>
          <Link
            href="/onboarding"
            className="px-4 py-2 rounded-xl bg-amber-400 text-gray-950 font-bold text-xs hover:bg-amber-300 transition-all flex items-center gap-1.5 whitespace-nowrap"
          >
            Link Handle
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* Header Banner & Global Stats */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 glass-card p-6 md:p-8 rounded-3xl border-white/10 relative overflow-hidden">
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400 uppercase tracking-wider">
            <Flame className="w-4 h-4 fill-emerald-400" />
            Welcome Back
          </div>
          <h1 className="text-2xl md:text-4xl font-extrabold text-white">
            {dbUser.name || user.firstName || "Hustler"}'s Dashboard
          </h1>
          <p className="text-sm text-gray-400">
            Linked LeetCode:{" "}
            <span className="font-mono text-emerald-400 font-semibold">
              {dbUser.leetcodeUsername ? `@${dbUser.leetcodeUsername}` : "Not linked"}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto relative z-10">
          <div className="px-5 py-3 rounded-2xl glass-card border-emerald-500/20 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-gray-400 font-medium">Total Points</div>
              <div className="text-xl font-extrabold text-white">{totalPoints}</div>
            </div>
          </div>

          <div className="px-5 py-3 rounded-2xl glass-card border-amber-500/20 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 border border-amber-500/20">
              <Flame className="w-5 h-5 fill-amber-400" />
            </div>
            <div>
              <div className="text-xs text-gray-400 font-medium">Current Streak</div>
              <div className="text-xl font-extrabold text-white">{currentStreak} Days</div>
            </div>
          </div>
        </div>
      </div>

      {/* Group Controls Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-2">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-400" />
            Your Accountability Groups
          </h2>
          <p className="text-xs text-gray-400">
            Groups you've created or joined. Daily targets are evaluated every night at 23:59 IST.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <ManualEvaluationButton />
          <JoinGroupModal />
          <CreateGroupModal />
        </div>
      </div>

      {/* Groups List Grid */}
      {groups.length === 0 ? (
        <div className="glass-card p-10 rounded-3xl text-center space-y-4 border-dashed border-white/10">
          <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 mx-auto">
            <Users className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">No groups joined yet</h3>
            <p className="text-sm text-gray-400 max-w-md mx-auto">
              Create your own group to set daily DSA targets or join an existing group using an invite code.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2">
            <JoinGroupModal />
            <CreateGroupModal />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {groups.map((group) => (
            <div
              key={group.id}
              className="glass-card p-6 rounded-3xl border-white/10 glass-card-hover flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-lg font-bold text-white hover:text-emerald-400 transition-colors">
                    <Link href={`/groups/${group.id}`}>{group.name}</Link>
                  </h3>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {group.inviteCode}
                  </span>
                </div>

                <div className="flex items-center gap-4 text-xs text-gray-400">
                  <div className="flex items-center gap-1.5">
                    <Target className="w-4 h-4 text-emerald-400" />
                    <span>
                      Target: <strong className="text-white">{group.defaultEasyRequired} Easy</strong> +{" "}
                      <strong className="text-white">{group.defaultMediumRequired} Medium</strong>
                    </span>
                  </div>
                </div>
              </div>

              <Link
                href={`/groups/${group.id}`}
                className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-200 font-semibold text-xs transition-colors flex items-center justify-center gap-2 border border-white/10"
              >
                View Dashboard & Leaderboard
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
