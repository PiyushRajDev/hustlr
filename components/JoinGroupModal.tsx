"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserPlus, X, Loader2 } from "lucide-react";

export default function JoinGroupModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [inviteCode, setInviteCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/groups/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inviteCode }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to join group");
      }

      setIsOpen(false);
      setInviteCode("");
      router.push(`/groups/${data.groupId}`);
      router.refresh();
    } catch (err: any) {
      setError(err?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="px-4 py-2.5 rounded-xl glass-card hover:bg-white/10 text-gray-200 font-semibold border border-white/10 transition-all flex items-center gap-2 text-sm"
      >
        <UserPlus className="w-4 h-4 text-emerald-400" />
        Join via Code
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="glass-card max-w-md w-full p-6 rounded-3xl border-white/10 shadow-2xl relative space-y-6">
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-5 right-5 text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <UserPlus className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-white">Join Accountability Group</h2>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleJoin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">
                  Invite Code
                </label>
                <input
                  type="text"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                  placeholder="e.g. HUSTLE-92A"
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-gray-900/90 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 text-sm font-mono tracking-wider uppercase"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading || !inviteCode.trim()}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 font-bold text-gray-950 hover:from-emerald-400 hover:to-green-500 transition-all flex items-center justify-center gap-2 text-sm shadow-md"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin text-gray-950" /> : "Join Group"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
