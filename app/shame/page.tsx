import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ShieldAlert, Flame, Skull, ExternalLink, Frown } from "lucide-react";

export const revalidate = 60; // Refresh every minute

export default async function WallOfShamePage() {
  // Query all recent missed challenge results
  const missedResults = await prisma.challengeResult.findMany({
    where: {
      completed: false,
    },
    include: {
      user: true,
      dailyChallenge: {
        include: {
          group: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 50,
  });

  return (
    <div className="space-y-8 pb-12">
      {/* Wall of Shame Header */}
      <div className="glass-card p-8 rounded-3xl border-red-500/30 bg-red-500/5 text-center space-y-4 shadow-2xl relative overflow-hidden">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-red-600 to-rose-500 text-white flex items-center justify-center mx-auto shadow-lg shadow-red-500/25 glow-red">
          <ShieldAlert className="w-9 h-9" />
        </div>
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold bg-red-500/10 text-red-400 border border-red-500/20 uppercase tracking-widest">
            Hall of Inactivity
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            The Wall of Shame
          </h1>
          <p className="text-sm sm:text-base text-gray-400 max-w-xl mx-auto">
            Where DSA slacker targets land. Daily target missed, streaks broken, -20 points deducted, and deterministic roasts preserved for eternity.
          </p>
        </div>
      </div>

      {/* Grid of Failed Submissions */}
      {missedResults.length === 0 ? (
        <div className="glass-card p-12 rounded-3xl text-center space-y-4 border-emerald-500/20">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center mx-auto">
            <Flame className="w-6 h-6 fill-emerald-400" />
          </div>
          <h2 className="text-xl font-bold text-white">The Wall of Shame is Empty!</h2>
          <p className="text-sm text-gray-400 max-w-md mx-auto">
            Incredible work! All hustlers are currently hitting their daily targets.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {missedResults.map((result) => {
            const groupName = result.dailyChallenge.group.name;
            const dateStr = result.dailyChallenge.date;
            const user = result.user;

            return (
              <div
                key={result.id}
                className="glass-card p-6 rounded-3xl border-red-500/20 hover:border-red-500/40 transition-all flex flex-col justify-between space-y-5 shadow-lg relative overflow-hidden group"
              >
                <div className="space-y-4">
                  {/* Card Top Details */}
                  <div className="flex items-start justify-between gap-2 border-b border-white/5 pb-3">
                    <div>
                      <div className="font-extrabold text-white text-lg group-hover:text-red-400 transition-colors">
                        {user.name || user.leetcodeUsername}
                      </div>
                      <a
                        href={`https://leetcode.com/${user.leetcodeUsername}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-mono text-emerald-400 hover:underline flex items-center gap-1"
                      >
                        @{user.leetcodeUsername}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>

                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-red-500/10 text-red-400 border border-red-500/20">
                      -20 pts penalty
                    </span>
                  </div>

                  {/* Roast Quote Box */}
                  <div className="p-4 rounded-2xl bg-black/40 border border-red-500/20 text-xs italic text-red-200/90 leading-relaxed font-serif relative">
                    <span className="text-2xl text-red-500 font-bold leading-none select-none">“</span>
                    {result.roast || "Failed to hit the daily LeetCode target."}
                    <span className="text-2xl text-red-500 font-bold leading-none select-none">”</span>
                  </div>

                  {/* Group & Date Context */}
                  <div className="flex items-center justify-between text-xs text-gray-400 pt-1">
                    <span>
                      Group: <strong className="text-white">{groupName}</strong>
                    </span>
                    <span>{dateStr}</span>
                  </div>
                </div>

                {/* Footer stats */}
                <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs font-medium text-gray-400">
                  <div className="flex items-center gap-1.5 text-red-400">
                    <Skull className="w-4 h-4" />
                    <span>Streak Reset to 0</span>
                  </div>

                  <span className="text-gray-500 text-[10px]">
                    Required: {result.dailyChallenge.easyRequired} E + {result.dailyChallenge.mediumRequired} M
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
