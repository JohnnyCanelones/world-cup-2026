"use client";

import Link from "next/link";
import { Card } from "@/components/ui/card";
import { useStoredAuthSession } from "@/hooks/use-stored-auth-session";

export function RequireLocalSession({ children }: { children: React.ReactNode }) {
  const { hasSession, ready } = useStoredAuthSession();

  if (!ready) {
    return <div className="h-28 animate-pulse rounded-lg bg-white/10" aria-hidden="true" />;
  }

  if (!hasSession) {
    return (
      <Card className="p-5 text-center">
        <h2 className="text-xl font-black text-white">Inicia sesión para continuar</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-zinc-400">
          Esta sección solo aparece cuando tienes una sesión guardada en este dispositivo.
        </p>
        <Link
          href="/login"
          className="mt-5 inline-flex h-11 items-center justify-center rounded-md bg-neon-500 px-4 font-bold text-surface-900 shadow-glow"
        >
          Entrar
        </Link>
      </Card>
    );
  }

  return children;
}
