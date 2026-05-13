"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getMyPredictions,
  getMyPredictionsWithMatches,
  upsertPrediction
} from "@/lib/services/predictions";
import type { Prediction } from "@/lib/types";
import type { PredictionInput } from "@/lib/validations/prediction";

export function useMyPredictions() {
  return useQuery({
    queryKey: ["predictions", "me"],
    queryFn: getMyPredictions,
    staleTime: 30_000
  });
}

export function useMyPredictionsWithMatches() {
  return useQuery({
    queryKey: ["predictions", "me", "with-matches"],
    queryFn: getMyPredictionsWithMatches,
    staleTime: 30_000
  });
}

export function useUpsertPrediction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: upsertPrediction,
    onMutate: async (input: PredictionInput) => {
      await queryClient.cancelQueries({ queryKey: ["predictions", "me"] });
      const previous = queryClient.getQueryData<Prediction[]>(["predictions", "me"]) ?? [];

      queryClient.setQueryData<Prediction[]>(["predictions", "me"], [
        ...previous.filter((prediction) => prediction.match_id !== input.matchId),
        {
          id: `optimistic-${input.matchId}`,
          user_id: "optimistic",
          match_id: input.matchId,
          home_score: input.homeScore,
          away_score: input.awayScore,
          points_awarded: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ]);

      return { previous };
    },
    onError: (_error, _input, context) => {
      queryClient.setQueryData(["predictions", "me"], context?.previous ?? []);
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ["predictions", "me"] });
      void queryClient.invalidateQueries({ queryKey: ["predictions", "me", "with-matches"] });
      void queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
    }
  });
}
