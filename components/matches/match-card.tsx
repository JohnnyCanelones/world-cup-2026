"use client";

import { m } from "framer-motion";
import { CheckCircle2, Clock, Lock, Save } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { StatusPill } from "@/components/ui/status-pill";
import { useNow } from "@/hooks/use-now";
import { useUpsertPrediction } from "@/hooks/use-predictions";
import { isPredictionLocked } from "@/lib/prediction-lock";
import type { Match, Prediction } from "@/lib/types";
import { formatKickoff, formatStage } from "@/lib/utils";

type MatchCardProps = {
  match: Match;
  prediction?: Prediction;
};

export function MatchCard({ match, prediction }: MatchCardProps) {
  const now = useNow();
  const locked = isPredictionLocked(match.locked_at, now);
  const mutation = useUpsertPrediction();
  const [homeScore, setHomeScore] = useState(prediction?.home_score ?? 0);
  const [awayScore, setAwayScore] = useState(prediction?.away_score ?? 0);

  useEffect(() => {
    if (!prediction) return;
    setHomeScore(prediction.home_score);
    setAwayScore(prediction.away_score);
  }, [prediction]);

  const statusTone = useMemo(() => {
    if (match.status === "finished") return "green";
    if (locked) return "amber";
    return "blue";
  }, [locked, match.status]);

  return (
    <m.article
      className="min-w-0 max-w-full"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
    >
      <Card className="p-3 sm:p-4">
        <div className="mb-4 flex min-w-0 items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-bold uppercase text-neon-400">{formatStage(match.stage)}</div>
            <h3 className="mt-1 break-words text-base font-black text-white sm:text-lg">
              {match.home_team.name} vs {match.away_team.name}
            </h3>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-zinc-400">
              <Clock aria-hidden className="h-4 w-4" />
              {formatKickoff(match.kickoff_at)}
              {match.venue ? ` · ${match.venue}` : null}
            </p>
          </div>
          <StatusPill tone={statusTone}>{locked ? "Bloqueado" : getMatchStatusLabel(match.status)}</StatusPill>
        </div>

        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-1.5 sm:gap-3">
          <ScoreInput
            label={match.home_team.fifa_code}
            flagUrl={match.home_team.flag_url}
            teamName={match.home_team.name}
            value={homeScore}
            disabled={locked || mutation.isPending}
            onChange={setHomeScore}
          />
          <span className="pb-3 text-xs font-bold text-zinc-500 sm:text-sm">vs</span>
          <ScoreInput
            label={match.away_team.fifa_code}
            flagUrl={match.away_team.flag_url}
            teamName={match.away_team.name}
            value={awayScore}
            disabled={locked || mutation.isPending}
            onChange={setAwayScore}
          />
        </div>

        <div className="mt-4 flex min-w-0 items-center justify-between gap-3">
          <PredictionStatus prediction={prediction} pending={mutation.isPending} />
          <Button
            size="sm"
            disabled={locked || mutation.isPending}
            onClick={() =>
              mutation.mutate({
                matchId: match.id,
                homeScore,
                awayScore
              })
            }
          >
            {locked ? <Lock aria-hidden className="h-4 w-4" /> : <Save aria-hidden className="h-4 w-4" />}
            {locked ? "Bloqueado" : "Guardar"}
          </Button>
        </div>
        {mutation.error ? (
          <p className="mt-3 text-sm font-medium text-red-300" role="alert">
            {mutation.error.message}
          </p>
        ) : null}
      </Card>
    </m.article>
  );
}

function PredictionStatus({ prediction, pending }: { prediction?: Prediction; pending: boolean }) {
  if (pending) {
    return <div className="text-sm font-semibold text-zinc-300">Guardando predicción...</div>;
  }

  if (!prediction) {
    return <div className="text-sm text-zinc-400">Haz tu pronóstico</div>;
  }

  return (
    <div className="flex min-w-0 items-center gap-2 text-sm">
      <CheckCircle2 aria-hidden className="h-4 w-4 shrink-0 text-neon-400" />
      <div className="min-w-0">
        <p className="font-bold text-neon-400">Ya predijiste</p>
        <p className="truncate text-zinc-300">
          {prediction.home_score} - {prediction.away_score}
        </p>
      </div>
    </div>
  );
}

function ScoreInput({
  label,
  flagUrl,
  teamName,
  value,
  disabled,
  onChange
}: {
  label: string;
  flagUrl?: string | null;
  teamName: string;
  value: number;
  disabled: boolean;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block min-w-0">
      <span className="mb-2 block truncate text-sm font-semibold text-zinc-300">{teamName}</span>
      <div className="grid min-w-0 grid-cols-[2.5rem_minmax(0,1fr)] items-center gap-2">
        <TeamFlag code={label} flagUrl={flagUrl} />
        <Input
          aria-label={`Marcador pronosticado para ${teamName}`}
          type="number"
          min={0}
          max={20}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(Number(event.target.value))}
          className="min-w-0 text-center text-lg font-black"
        />
      </div>
    </label>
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

function getMatchStatusLabel(status: Match["status"]) {
  const labels = {
    scheduled: "Programado",
    live: "En vivo",
    finished: "Finalizado",
    postponed: "Postergado"
  };

  return labels[status];
}
