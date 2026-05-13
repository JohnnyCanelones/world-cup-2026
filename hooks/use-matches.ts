"use client";

import { useQuery } from "@tanstack/react-query";
import { getFinishedMatches, getUpcomingMatches } from "@/lib/services/matches";

export function useMatches() {
  return useQuery({
    queryKey: ["matches", "upcoming"],
    queryFn: getUpcomingMatches,
    staleTime: 60_000
  });
}

export function useFinishedMatches() {
  return useQuery({
    queryKey: ["matches", "finished"],
    queryFn: getFinishedMatches,
    staleTime: 60_000
  });
}
