"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, UserPlus, CheckCircle2 } from "lucide-react";

interface JoinGroupConfirmButtonProps {
  inviteCode: string;
}

export default function JoinGroupConfirmButton({ inviteCode }: JoinGroupConfirmButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const handleJoin = async () => {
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

      setSuccess(true);
      setTimeout(() => {
        router.push(`/groups/${data.groupId}`);
        router.refresh();
      }, 800);
    } catch (err: any) {
      setError(err?.message || "Failed to join group.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3 w-full">
      {error && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
          {error}
        </div>
      )}

      {success ? (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold flex items-center justify-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          Successfully joined! Redirecting to group...
        </div>
      ) : (
        <button
          onClick={handleJoin}
          disabled={loading}
          className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 font-bold text-gray-950 hover:from-emerald-400 hover:to-green-500 transition-all flex items-center justify-center gap-2 text-base shadow-lg shadow-emerald-500/20"
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin text-gray-950" />
          ) : (
            <>
              <UserPlus className="w-5 h-5" />
              Join Group Now
            </>
          )}
        </button>
      )}
    </div>
  );
}
