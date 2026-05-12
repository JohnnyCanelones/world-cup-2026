import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { MatchList } from "@/components/matches/match-list";

export const metadata: Metadata = {
  title: "Partidos",
  description: "Pronostica los próximos partidos del Mundial 2026 antes del pitazo inicial."
};

export default function MatchesPage() {
  return (
    <AppShell>
      <div className="mb-5">
        <h1 className="text-3xl font-black text-white">Partidos</h1>
        <p className="mt-2 text-zinc-400">Las predicciones se bloquean automáticamente al inicio de cada partido.</p>
      </div>
      <MatchList />
    </AppShell>
  );
}
