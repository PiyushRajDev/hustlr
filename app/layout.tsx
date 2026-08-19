import type { Metadata } from "next";
import { ClerkProvider, SignedIn, SignedOut, UserButton, SignInButton, SignUpButton } from "@clerk/nextjs";
import Link from "next/link";
import { Flame, ShieldAlert, Trophy, LayoutDashboard, UserCheck } from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: "hustlr — Multi-Group LeetCode Accountability",
  description: "Set daily DSA targets, build streaks, compare leaderboards, or end up on the Wall of Shame.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className="min-h-screen flex flex-col antialiased">
          {/* Top Navbar */}
          <header className="sticky top-0 z-50 glass-card border-b border-white/10 px-4 lg:px-8 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-6">
              <Link href="/dashboard" className="flex items-center gap-2.5 group">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-green-400 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform">
                  <Flame className="w-5 h-5 text-gray-950 fill-gray-950" />
                </div>
                <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-gray-200 to-emerald-400 bg-clip-text text-transparent">
                  hustlr
                </span>
              </Link>

              <nav className="hidden md:flex items-center gap-1.5 text-sm font-medium text-gray-300">
                <Link
                  href="/dashboard"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:text-white hover:bg-white/5 transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4 text-emerald-400" />
                  Dashboard
                </Link>
                <Link
                  href="/shame"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:text-white hover:bg-white/5 transition-colors"
                >
                  <ShieldAlert className="w-4 h-4 text-red-400" />
                  Wall of Shame
                </Link>
              </nav>
            </div>

            <div className="flex items-center gap-3">
              <SignedIn>
                <Link
                  href="/onboarding"
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 transition-colors"
                >
                  <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                  LeetCode Handle
                </Link>
                <UserButton
                  appearance={{
                    elements: {
                      avatarBox: "w-9 h-9 border border-white/20 shadow-md",
                    },
                  }}
                />
              </SignedIn>
              <SignedOut>
                <div className="flex items-center gap-2">
                  <SignInButton mode="modal">
                    <button className="px-3.5 py-1.5 text-xs font-semibold rounded-xl text-gray-300 hover:text-white hover:bg-white/5 transition-colors">
                      Sign In
                    </button>
                  </SignInButton>
                  <SignUpButton mode="modal">
                    <button className="px-4 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 text-gray-950 hover:from-emerald-400 hover:to-green-500 transition-all shadow-md shadow-emerald-500/20">
                      Sign Up
                    </button>
                  </SignUpButton>
                </div>
              </SignedOut>
            </div>
          </header>

          {/* Main Content Area */}
          <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
            {children}
          </main>

          {/* Footer */}
          <footer className="border-t border-white/5 py-6 px-4 text-center text-xs text-gray-500">
            <p>hustlr &copy; {new Date().getFullYear()} — Multi-Group LeetCode Accountability Platform</p>
          </footer>
        </body>
      </html>
    </ClerkProvider>
  );
}
