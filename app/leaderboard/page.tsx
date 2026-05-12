import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { LeaderboardTable } from "@/components/leaderboard/leaderboard-table";

export const metadata: Metadata = {
  title: "Ranking",
  description: "Sigue el ranking de predicciones, marcadores exactos e insignias del Mundial 2026."
};

export default function LeaderboardPage() {
  return (
    <AppShell>
      <div className="mb-5">
        <h1 className="text-3xl font-black text-white">Ranking</h1>
        <p className="mt-2 text-zinc-400">Los marcadores exactos dan más puntos. Los resultados acertados te mantienen en pelea.</p>
      </div>
      <LeaderboardTable />
    </AppShell>
  );
}
