import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Flame, ShieldAlert, Users, Zap, CheckCircle2, ArrowRight } from "lucide-react";

export default async function HomePage() {
  const { userId } = await auth();

  if (userId) {
    redirect("/dashboard");
  }

  return (
    <div className="flex flex-col items-center justify-center py-12 md:py-20 text-center max-w-4xl mx-auto space-y-12">
      {/* Hero Header */}
      <div className="space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-card border-emerald-500/30 text-emerald-400 text-xs font-semibold uppercase tracking-wider">
          <Flame className="w-4 h-4 fill-emerald-400" />
          LeetCode Accountability Engine
        </div>
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight bg-gradient-to-b from-white via-gray-100 to-gray-400 bg-clip-text text-transparent leading-tight">
          Hustle Together. <br className="hidden sm:inline" />
          <span className="bg-gradient-to-r from-emerald-400 via-green-400 to-teal-300 bg-clip-text text-transparent">
            No Missed Targets.
          </span>
        </h1>
        <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
          Create or join LeetCode accountability groups with your friends. Set daily targets, build unstoppable streaks, climb the leaderboard, or face the public Wall of Shame.
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto">
        <Link
          href="/sign-in"
          className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-green-600 font-bold text-gray-950 hover:from-emerald-400 hover:to-green-500 transition-all shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 text-base"
        >
          Get Started Free
          <ArrowRight className="w-5 h-5" />
        </Link>
        <Link
          href="/shame"
          className="w-full sm:w-auto px-8 py-3.5 rounded-2xl glass-card hover:bg-white/10 text-gray-200 font-semibold transition-all border border-red-500/30 flex items-center justify-center gap-2 text-base text-red-400 hover:text-red-300"
        >
          <ShieldAlert className="w-5 h-5 text-red-400" />
          Wall of Shame
        </Link>
      </div>

      {/* Feature Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-left w-full pt-8">
        <div className="glass-card p-6 rounded-2xl border-emerald-500/20">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 mb-4 border border-emerald-500/20">
            <Users className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">Group Challenges</h3>
          <p className="text-sm text-gray-400 leading-relaxed">
            Create custom groups, generate unique invite codes, and set custom daily Easy and Medium requirements.
          </p>
        </div>

        <div className="glass-card p-6 rounded-2xl border-emerald-500/20">
          <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center text-green-400 mb-4 border border-green-500/20">
            <Zap className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">Automated Evaluation</h3>
          <p className="text-sm text-gray-400 leading-relaxed">
            Our daily job diffs LeetCode profile snapshots automatically. Earn points for solved problems and 7-day streak bonuses.
          </p>
        </div>

        <div className="glass-card p-6 rounded-2xl border-red-500/20">
          <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center text-red-400 mb-4 border border-red-500/20">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">Wall of Shame</h3>
          <p className="text-sm text-gray-400 leading-relaxed">
            Miss today's target? Suffer a -20 point penalty, lose your streak, and get exposed on the Wall of Shame with a custom roast.
          </p>
        </div>
      </div>
    </div>
  );
}
