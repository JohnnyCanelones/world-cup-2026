"use client";

import { MatchCard } from "@/components/matches/match-card";
import { MatchSkeleton } from "@/components/matches/match-skeleton";
import { useMatches } from "@/hooks/use-matches";
import { useMyPredictions } from "@/hooks/use-predictions";

export function MatchList() {
  const matches = useMatches();
  const predictions = useMyPredictions();

  if (matches.isLoading || predictions.isLoading) {
    return (
      <div className="grid min-w-0 gap-4 md:grid-cols-2">
        {Array.from({ length: 6 }).map((_, index) => (
          <MatchSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (matches.error) {
    return <p className="rounded-lg border border-red-400/30 bg-red-500/10 p-4 text-red-200">No se pudieron cargar los partidos.</p>;
  }

  const byMatch = new Map(predictions.data?.map((prediction) => [prediction.match_id, prediction]));

  return (
    <div className="grid min-w-0 gap-4 md:grid-cols-2">
      {matches.data?.map((match) => (
        <MatchCard key={match.id} match={match} prediction={byMatch.get(match.id)} />
      ))}
    </div>
  );
}
