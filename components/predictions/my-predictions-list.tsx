"use client";

import Link from "next/link";
import { CalendarDays, Medal, PencilLine } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusPill } from "@/components/ui/status-pill";
import { useMyPredictionsWithMatches } from "@/hooks/use-predictions";
import type { Match } from "@/lib/types";
import { formatKickoff, formatStage } from "@/lib/utils";

export function MyPredictionsList() {
  const predictions = useMyPredictionsWithMatches();

  if (predictions.isLoading) {
    return (
      <div className="grid gap-3">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-32 w-full" />
        ))}
      </div>
    );
  }

  if (predictions.error) {
    return (
      <p className="rounded-lg border border-red-400/30 bg-red-500/10 p-4 text-red-200">
        No se pudieron cargar tus predicciones.
      </p>
    );
  }

  if (!predictions.data?.length) {
    return (
      <Card className="p-5 text-center">
        <PencilLine aria-hidden className="mx-auto mb-3 h-8 w-8 text-neon-400" />
        <h2 className="text-xl font-black text-white">Todavía no tienes predicciones</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-zinc-400">
          Ve a partidos, guarda tus marcadores y volverán a aparecer aquí con sus puntos.
        </p>
        <Link
          href="/matches"
          className="mt-5 inline-flex h-11 items-center justify-center rounded-md bg-neon-500 px-4 font-bold text-surface-900 shadow-glow"
        >
          Ir a partidos
        </Link>
      </Card>
    );
  }

  const totalPoints = predictions.data.reduce((sum, prediction) => sum + prediction.points_awarded, 0);

  return (
    <div className="min-w-0 space-y-4">
      <div className="grid min-w-0 gap-3 sm:grid-cols-3">
        <SummaryCard label="Predicciones" value={predictions.data.length} />
        <SummaryCard label="Puntos ganados" value={totalPoints} />
        <SummaryCard
          label="Exactos"
          value={predictions.data.filter((prediction) => prediction.points_awarded >= 5).length}
        />
      </div>

      <div className="grid min-w-0 gap-3">
        {predictions.data.map((prediction) => {
          const locked = new Date(prediction.match.locked_at).getTime() <= Date.now();

          return (
            <Card key={prediction.id} className="p-3 sm:p-4">
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <StatusPill tone={getStatusTone(prediction.match, locked)}>
                      {locked ? "Bloqueado" : getMatchStatusLabel(prediction.match.status)}
                    </StatusPill>
                    <span className="text-xs font-bold uppercase text-neon-400">
                      {formatStage(prediction.match.stage)}
                    </span>
                  </div>
                  <h2 className="truncate text-lg font-black text-white">
                    {prediction.match.home_team.name} vs {prediction.match.away_team.name}
                  </h2>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-zinc-400">
                    <CalendarDays aria-hidden className="h-4 w-4" />
                    {formatKickoff(prediction.match.kickoff_at)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-black text-neon-400">{prediction.points_awarded}</p>
                  <p className="text-xs font-bold uppercase text-zinc-500">pts</p>
                </div>
              </div>

              <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1.5 rounded-lg bg-white/[0.05] p-2 sm:gap-3 sm:p-3">
                <TeamScore
                  code={prediction.match.home_team.fifa_code}
                  flagUrl={prediction.match.home_team.flag_url}
                  name={prediction.match.home_team.name}
                  score={prediction.home_score}
                />
                <span className="text-xs font-black text-zinc-500 sm:text-sm">vs</span>
                <TeamScore
                  code={prediction.match.away_team.fifa_code}
                  flagUrl={prediction.match.away_team.flag_url}
                  name={prediction.match.away_team.name}
                  score={prediction.away_score}
                />
              </div>

              {prediction.match.status === "finished" ? (
                <div className="mt-3 flex items-center gap-2 text-sm text-zinc-300">
                  <Medal aria-hidden className="h-4 w-4 text-neon-400" />
                  Resultado final: {prediction.match.home_score} - {prediction.match.away_score}
                </div>
              ) : null}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function SummaryCard({ label, value }: { label: string; value: number }) {
  return (
    <Card className="p-4">
      <p className="text-sm font-semibold text-zinc-400">{label}</p>
      <p className="mt-1 text-2xl font-black text-white">{value}</p>
    </Card>
  );
}

function TeamScore({
  code,
  flagUrl,
  name,
  score
}: {
  code: string;
  flagUrl?: string | null;
  name: string;
  score: number;
}) {
  return (
    <div className="min-w-0">
      <p className="truncate text-sm font-semibold text-zinc-300">{name}</p>
      <div className="mt-2 grid min-w-0 grid-cols-[2.5rem_minmax(0,1fr)] items-center gap-2">
        <TeamFlag code={code} flagUrl={flagUrl} />
        <span className="text-2xl font-black text-white sm:text-3xl">{score}</span>
      </div>
    </div>
  );
}

function TeamFlag({ code, flagUrl }: { code: string; flagUrl?: string | null }) {
  return (
    <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-md bg-white/10 text-xs font-black sm:h-10 sm:w-10">
      {flagUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={flagUrl} alt="" className="h-full w-full object-contain p-1" loading="lazy" />
      ) : (
        code
      )}
    </span>
  );
}

function getStatusTone(match: Match, locked: boolean) {
  if (match.status === "finished") return "green";
  if (locked) return "amber";
  return "blue";
}

function getMatchStatusLabel(status: Match["status"]) {
  const labels = {
    scheduled: "Programado",
    live: "En vivo",
    finished: "Finalizado",
    postponed: "Postergado"
  };

  return labels[status];
}
