"use client";

import { m } from "framer-motion";
import { Medal, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useLeaderboard } from "@/hooks/use-leaderboard";
import { getInitials } from "@/lib/utils";

export function LeaderboardTable() {
  const leaderboard = useLeaderboard();

  if (leaderboard.isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 8 }).map((_, index) => (
          <Skeleton key={index} className="h-20 w-full" />
        ))}
      </div>
    );
  }

  if (leaderboard.error) {
    return <p className="rounded-lg border border-red-400/30 bg-red-500/10 p-4 text-red-200">No se pudo cargar el ranking.</p>;
  }

  return (
    <div className="min-w-0 space-y-3">
      {leaderboard.data?.map((entry, index) => (
        <m.div
          key={entry.id}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.03 }}
        >
          <Card className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 p-3 sm:gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-md bg-white/10 font-black">
              {entry.rank && entry.rank <= 3 ? <Medal aria-hidden className="h-5 w-5 text-neon-400" /> : entry.rank}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-pitch-600 text-xs font-black">
                  {getInitials(entry.display_name ?? entry.username)}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-black text-white">{entry.display_name ?? entry.username}</p>
                  <p className="text-sm text-zinc-400">
                    {entry.exact_scores} exactos · {entry.outcomes} resultados
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="text-right">
                <p className="text-xl font-black text-neon-400">{entry.total_points}</p>
                <p className="text-xs font-bold uppercase text-zinc-500">pts</p>
              </div>
              <Button
                aria-label={`Compartir tarjeta de ranking de ${entry.username}`}
                variant="ghost"
                size="icon"
                onClick={() => void navigator.share?.({ url: `/api/og/rank/${entry.id}` })}
              >
                <Share2 aria-hidden className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        </m.div>
      ))}
    </div>
  );
}
