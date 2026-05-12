"use client";

import { RefreshCcw, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusPill } from "@/components/ui/status-pill";
import { useMatches } from "@/hooks/use-matches";
import { formatKickoff, formatStage } from "@/lib/utils";

export function AdminDashboard() {
  const matches = useMatches();

  async function syncMatches() {
    await fetch("/api/sync/matches", { method: "POST" });
    await matches.refetch();
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_22rem]">
      <section className="space-y-3">
        {matches.data?.map((match) => (
          <Card key={match.id} className="grid gap-3 p-4 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <div className="mb-1 flex items-center gap-2">
                <StatusPill tone={match.status === "finished" ? "green" : "blue"}>
                  {getMatchStatusLabel(match.status)}
                </StatusPill>
                <span className="text-xs font-bold uppercase text-zinc-500">{formatStage(match.stage)}</span>
              </div>
              <h2 className="font-black text-white">
                {match.home_team.name} vs {match.away_team.name}
              </h2>
              <p className="text-sm text-zinc-400">{formatKickoff(match.kickoff_at)}</p>
            </div>
            <div className="text-sm font-bold text-zinc-300">
              Cierre: {formatKickoff(match.locked_at)}
            </div>
          </Card>
        ))}
      </section>
      <aside className="space-y-4">
        <Card className="p-4">
          <ShieldCheck aria-hidden className="mb-3 h-6 w-6 text-neon-400" />
          <h2 className="text-lg font-black text-white">Operaciones</h2>
          <p className="mt-1 text-sm text-zinc-400">
            Sincroniza partidos con el proveedor configurado. Luego los jobs de puntaje actualizan las predicciones.
          </p>
          <Button className="mt-4 w-full" onClick={syncMatches}>
            <RefreshCcw aria-hidden className="h-4 w-4" />
            Sincronizar partidos
          </Button>
        </Card>
      </aside>
    </div>
  );
}

function getMatchStatusLabel(status: string) {
  const labels: Record<string, string> = {
    scheduled: "Programado",
    live: "En vivo",
    finished: "Finalizado",
    postponed: "Postergado"
  };

  return labels[status] ?? status;
}
