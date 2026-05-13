"use client";

import { Medal } from "lucide-react";
import { Card } from "@/components/ui/card";
import { StatusPill } from "@/components/ui/status-pill";
import type { Match, Prediction } from "@/lib/types";
import { formatKickoff, formatStage } from "@/lib/utils";

type FinishedMatchCardProps = {
  match: Match;
  prediction?: Prediction;
};

export function FinishedMatchCard({ match, prediction }: FinishedMatchCardProps) {
  return (
    <Card className="relative overflow-hidden p-4">
      <div className="absolute right-3 top-3 rounded-lg border border-white/10 bg-surface-900/95 px-3 py-2 text-right shadow-xl">
        <p className="text-xs font-bold uppercase text-zinc-500">Tu predicción</p>
        {prediction ? (
          <>
            <p className="mt-1 text-lg font-black text-white">
              {prediction.home_score} - {prediction.away_score}
            </p>
            <p className="text-xs font-bold text-neon-400">{prediction.points_awarded} pts</p>
          </>
        ) : (
          <p className="mt-1 text-sm font-bold text-zinc-400">Sin pronóstico</p>
        )}
      </div>

      <div className="pr-32">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <StatusPill tone="green">Finalizado</StatusPill>
          <span className="text-xs font-bold uppercase text-neon-400">{formatStage(match.stage)}</span>
        </div>
        <p className="text-sm text-zinc-400">{formatKickoff(match.kickoff_at)}</p>
      </div>

      <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <TeamResult
          code={match.home_team.fifa_code}
          flagUrl={match.home_team.flag_url}
          name={match.home_team.name}
          score={match.home_score}
        />
        <span className="text-sm font-black text-zinc-500">vs</span>
        <TeamResult
          code={match.away_team.fifa_code}
          flagUrl={match.away_team.flag_url}
          name={match.away_team.name}
          score={match.away_score}
          align="right"
        />
      </div>

      {prediction ? (
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-white/[0.05] px-3 py-2 text-sm text-zinc-300">
          <Medal aria-hidden className="h-4 w-4 text-neon-400" />
          Ganaste {prediction.points_awarded} puntos en este partido.
        </div>
      ) : (
        <div className="mt-4 rounded-lg bg-white/[0.05] px-3 py-2 text-sm text-zinc-400">
          No hiciste predicción para este partido.
        </div>
      )}
    </Card>
  );
}

function TeamResult({
  code,
  flagUrl,
  name,
  score,
  align = "left"
}: {
  code: string;
  flagUrl?: string | null;
  name: string;
  score: number | null;
  align?: "left" | "right";
}) {
  return (
    <div className={align === "right" ? "text-right" : undefined}>
      <p className="truncate text-sm font-semibold text-zinc-300">{name}</p>
      <div className={`mt-2 flex items-center gap-2 ${align === "right" ? "justify-end" : ""}`}>
        {align === "left" ? <TeamFlag code={code} flagUrl={flagUrl} /> : null}
        <span className="text-4xl font-black text-white">{score ?? "-"}</span>
        {align === "right" ? <TeamFlag code={code} flagUrl={flagUrl} /> : null}
      </div>
    </div>
  );
}

function TeamFlag({ code, flagUrl }: { code: string; flagUrl?: string | null }) {
  return (
    <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-md bg-white/10 text-xs font-black">
      {flagUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={flagUrl} alt="" className="h-full w-full object-contain p-1" loading="lazy" />
      ) : (
        code
      )}
    </span>
  );
}
