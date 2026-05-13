import Link from "next/link";
import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { FinishedMatchList } from "@/components/matches/finished-match-list";

export const metadata: Metadata = {
  title: "Partidos finalizados",
  description: "Revisa resultados finales, tus predicciones y puntos ganados."
};

export default function FinishedMatchesPage() {
  return (
    <AppShell>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="break-words text-3xl font-black text-white">Partidos finalizados</h1>
          <p className="mt-2 text-zinc-400">Resultados oficiales, tu pronóstico y puntos ganados.</p>
        </div>
        <Link href="/matches" className="text-sm font-bold text-neon-400">
          Ver próximos partidos
        </Link>
      </div>
      <FinishedMatchList />
    </AppShell>
  );
}
