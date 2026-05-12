"use client";

import { useQuery } from "@tanstack/react-query";
import { getLeaderboard } from "@/lib/services/leaderboard";

export function useLeaderboard() {
  return useQuery({
    queryKey: ["leaderboard"],
    queryFn: getLeaderboard,
    staleTime: 45_000
  });
}
