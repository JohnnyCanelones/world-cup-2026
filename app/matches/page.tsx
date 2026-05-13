import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { MatchList } from "@/components/matches/match-list";

export const metadata: Metadata = {
  title: "Partidos",
  description: "Pronostica los próximos partidos del Mundial 2026 antes del pitazo inicial."
};

export default function MatchesPage() {
  return (
    <AppShell>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-black text-white">Partidos</h1>
          <p className="mt-2 text-zinc-400">Solo aparecen partidos no finalizados. Las predicciones se bloquean al inicio.</p>
        </div>
        <Link href="/matches/finished" className="text-sm font-bold text-neon-400">
          Ver finalizados
        </Link>
      </div>
      <MatchList />
    </AppShell>
  );
}
