"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CalendarCheck,
  CalendarDays,
  Menu,
  Shield,
  Trophy,
  UserRound,
  X
} from "lucide-react";
import { useState } from "react";
import { useStoredAuthSession } from "@/hooks/use-stored-auth-session";
import { cn } from "@/lib/utils";

const primaryItems = [
  { href: "/", label: "Inicio", icon: Trophy },
  { href: "/matches", label: "Partidos", icon: CalendarDays },
  { href: "/predictions", label: "Mis picks", icon: CalendarCheck }
];

const menuItems = [
  { href: "/matches/finished", label: "Finales", icon: CalendarCheck },
  { href: "/leaderboard", label: "Ranking", icon: BarChart3 },
  { href: "/profile", label: "Perfil", icon: UserRound },
  { href: "/admin", label: "Admin", icon: Shield }
];

export function BottomNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { hasSession, ready } = useStoredAuthSession();
  const showPrivateLinks = ready && hasSession;
  const visiblePrimaryItems = primaryItems.filter((item) => showPrivateLinks || item.href !== "/predictions");
  const visibleMenuItems = menuItems.filter((item) => {
    if (!showPrivateLinks && (item.href === "/profile" || item.href === "/admin")) return false;
    return true;
  });
  const navColumns = visiblePrimaryItems.length + 1;

  return (
    <>
      {open ? (
        <button
          aria-label="Cerrar menú"
          className="fixed inset-0 z-40 bg-black/45 md:hidden"
          onClick={() => setOpen(false)}
          type="button"
        />
      ) : null}

      <div
        className={cn(
          "fixed inset-x-3 bottom-20 z-50 origin-bottom rounded-lg border border-white/10 bg-surface-900/98 p-2 shadow-2xl shadow-black/40 backdrop-blur transition md:hidden",
          open ? "scale-100 opacity-100" : "pointer-events-none scale-95 opacity-0"
        )}
      >
        <div className="mb-1 flex items-center justify-between px-2 py-1">
          <p className="text-xs font-black uppercase text-zinc-500">Menú</p>
          <button
            aria-label="Cerrar menú"
            className="grid h-9 w-9 place-items-center rounded-md text-zinc-300 hover:bg-white/[0.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-400"
            onClick={() => setOpen(false)}
            type="button"
          >
            <X aria-hidden className="h-5 w-5" />
          </button>
        </div>
        <ul className="grid gap-1">
          {visibleMenuItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex h-12 items-center gap-3 rounded-md px-3 text-sm font-semibold text-zinc-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-400",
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
      </div>

      <nav
        aria-label="Navegación principal"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-surface-900/95 px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2 backdrop-blur md:hidden"
      >
        <ul
          className="grid gap-1"
          style={{
            gridTemplateColumns: `repeat(${navColumns}, minmax(0, 1fr))`
          }}
        >
          {visiblePrimaryItems.map((item) => {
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
          <li>
            <button
              aria-expanded={open}
              aria-label="Abrir menú"
              className={cn(
                "flex h-12 w-full flex-col items-center justify-center gap-1 rounded-md text-xs font-semibold text-zinc-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-400",
                open && "bg-neon-500/[0.15] text-neon-400"
              )}
              onClick={() => setOpen((value) => !value)}
              type="button"
            >
              <Menu aria-hidden className="h-5 w-5" />
              <span>Menú</span>
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
}
