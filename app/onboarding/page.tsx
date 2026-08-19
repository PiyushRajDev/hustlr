import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { upsertClerkUser, getCurrentDbUser } from "@/lib/user";
import OnboardingForm from "@/components/OnboardingForm";
import { UserCheck, ShieldCheck } from "lucide-react";

export default async function OnboardingPage() {
  const { userId: clerkId } = await auth();
  const user = await currentUser();

  if (!clerkId || !user) {
    redirect("/sign-in");
  }

  const primaryEmail = user.emailAddresses[0]?.emailAddress;
  const fullName = `${user.firstName || ""} ${user.lastName || ""}`.trim();

  const dbUser = await upsertClerkUser(clerkId, primaryEmail, fullName);

  return (
    <div className="max-w-xl mx-auto py-10 space-y-8">
      <div className="glass-card p-8 rounded-3xl border-emerald-500/20 shadow-2xl space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Link Your LeetCode Account</h1>
            <p className="text-sm text-gray-400">
              Enter your official LeetCode handle so hustlr can verify and fetch your daily submission snapshots.
            </p>
          </div>
        </div>

        {dbUser.leetcodeUsername && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 flex-shrink-0" />
            <div>
              Currently linked: <strong className="font-semibold text-white">{dbUser.leetcodeUsername}</strong>
            </div>
          </div>
        )}

        <OnboardingForm initialUsername={dbUser.leetcodeUsername || ""} userId={dbUser.id} />
      </div>
    </div>
  );
}
