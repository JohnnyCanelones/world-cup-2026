import Link from "next/link";
import { Trophy } from "lucide-react";
import { AuthMenu } from "@/components/auth/auth-menu";
import { BottomNav } from "@/components/layout/bottom-nav";
import { cn } from "@/lib/utils";

const navLinkClass = cn(
  "inline-flex h-10 items-center justify-center rounded-md px-3 text-sm font-semibold text-zinc-200 transition hover:bg-white/[0.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-400"
);

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-surface-900/70 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2 font-black text-white">
            <span className="grid h-9 w-9 place-items-center rounded-md bg-neon-500 text-surface-900">
              <Trophy aria-hidden className="h-5 w-5" />
            </span>
            <span>WorldCup 2026</span>
          </Link>
          <div className="hidden items-center gap-2 md:flex">
            <Link href="/matches" className={navLinkClass}>
              Partidos
            </Link>
            <Link href="/predictions" className={navLinkClass}>
              Mis predicciones
            </Link>
            <Link href="/matches/finished" className={navLinkClass}>
              Finalizados
            </Link>
            <Link href="/leaderboard" className={navLinkClass}>
              Ranking
            </Link>
            <AuthMenu />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-6 md:py-8">{children}</main>
      <BottomNav />
    </div>
  );
}
