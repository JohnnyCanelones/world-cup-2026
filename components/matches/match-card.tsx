"use client";

import { m } from "framer-motion";
import { Clock, Lock, Save } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { StatusPill } from "@/components/ui/status-pill";
import { useUpsertPrediction } from "@/hooks/use-predictions";
import type { Match, Prediction } from "@/lib/types";
import { formatKickoff, formatStage } from "@/lib/utils";

type MatchCardProps = {
  match: Match;
  prediction?: Prediction;
};

export function MatchCard({ match, prediction }: MatchCardProps) {
  const locked = new Date(match.locked_at).getTime() <= Date.now();
  const mutation = useUpsertPrediction();
  const [homeScore, setHomeScore] = useState(prediction?.home_score ?? 1);
  const [awayScore, setAwayScore] = useState(prediction?.away_score ?? 1);

  const statusTone = useMemo(() => {
    if (match.status === "finished") return "green";
    if (locked) return "amber";
    return "blue";
  }, [locked, match.status]);

  return (
    <m.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
    >
      <Card className="p-4">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase text-neon-400">{formatStage(match.stage)}</div>
            <h3 className="mt-1 text-lg font-black text-white">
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

        <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-3">
          <ScoreInput
            label={match.home_team.fifa_code}
            teamName={match.home_team.name}
            value={homeScore}
            disabled={locked || mutation.isPending}
            onChange={setHomeScore}
          />
          <span className="pb-3 text-sm font-bold text-zinc-500">vs</span>
          <ScoreInput
            label={match.away_team.fifa_code}
            teamName={match.away_team.name}
            value={awayScore}
            disabled={locked || mutation.isPending}
            onChange={setAwayScore}
          />
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="text-sm text-zinc-400">
            {prediction ? `${prediction.points_awarded} pts ganados` : "Haz tu pronóstico"}
          </div>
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

function ScoreInput({
  label,
  teamName,
  value,
  disabled,
  onChange
}: {
  label: string;
  teamName: string;
  value: number;
  disabled: boolean;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block">
      <span className="mb-2 block truncate text-sm font-semibold text-zinc-300">{teamName}</span>
      <div className="flex items-center gap-2">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-white/10 text-xs font-black">
          {label}
        </span>
        <Input
          aria-label={`Marcador pronosticado para ${teamName}`}
          type="number"
          min={0}
          max={20}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(Number(event.target.value))}
          className="text-center text-lg font-black"
        />
      </div>
    </label>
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
