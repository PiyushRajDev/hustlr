"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";

interface OnboardingFormProps {
  initialUsername: string;
  userId: string;
}

export default function OnboardingForm({ initialUsername, userId }: OnboardingFormProps) {
  const [username, setUsername] = useState(initialUsername);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const res = await fetch("/api/user/leetcode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to update LeetCode username.");
      }

      setSuccess(true);
      setTimeout(() => {
        router.push("/dashboard");
        router.refresh();
      }, 1000);
    } catch (err: any) {
      setError(err?.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>LeetCode handle verified! Redirecting to dashboard...</span>
        </div>
      )}

      <div className="space-y-2">
        <label htmlFor="leetcode-username" className="block text-sm font-semibold text-gray-300">
          LeetCode Username
        </label>
        <input
          id="leetcode-username"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="e.g. tour_de_code"
          required
          disabled={loading}
          className="w-full px-4 py-3 rounded-xl bg-gray-900/80 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all text-base"
        />
      </div>

      <button
        type="submit"
        disabled={loading || !username.trim()}
        className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 font-bold text-gray-950 hover:from-emerald-400 hover:to-green-500 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 text-base"
      >
        {loading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin text-gray-950" />
            Verifying LeetCode Profile...
          </>
        ) : (
          <>
            Save & Continue
            <ArrowRight className="w-5 h-5" />
          </>
        )}
      </button>
    </form>
  );
}
