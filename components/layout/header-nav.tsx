"use client";

import Link from "next/link";
import { AuthMenu } from "@/components/auth/auth-menu";
import { useStoredAuthSession } from "@/hooks/use-stored-auth-session";

export function HeaderNav({ linkClassName }: { linkClassName: string }) {
  const { hasSession, ready } = useStoredAuthSession();

  return (
    <div className="hidden items-center gap-2 md:flex">
      <Link href="/matches" className={linkClassName}>
        Partidos
      </Link>
      {ready && hasSession ? (
        <Link href="/predictions" className={linkClassName}>
          Mis predicciones
        </Link>
      ) : null}
      <Link href="/matches/finished" className={linkClassName}>
        Finalizados
      </Link>
      <Link href="/leaderboard" className={linkClassName}>
        Ranking
      </Link>
      <AuthMenu />
    </div>
  );
}
