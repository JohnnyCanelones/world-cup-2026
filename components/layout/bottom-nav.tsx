"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, CalendarCheck, CalendarDays, Trophy, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", label: "Inicio", icon: Trophy },
  { href: "/matches", label: "Partidos", icon: CalendarDays },
  { href: "/predictions", label: "Mis picks", icon: CalendarCheck },
  { href: "/matches/finished", label: "Finales", icon: CalendarCheck },
  { href: "/leaderboard", label: "Ranking", icon: BarChart3 },
  { href: "/profile", label: "Perfil", icon: UserRound }
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-surface-900/95 px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2 backdrop-blur md:hidden"
    >
      <ul className="grid grid-cols-5 gap-1">
        {items.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "flex h-12 flex-col items-center justify-center gap-1 rounded-md text-xs font-semibold text-zinc-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-400",
                  active && "bg-neon-500/[0.15] text-neon-400"
                )}
              >
                <Icon aria-hidden className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
