"use client";

import { useQuery } from "@tanstack/react-query";
import { getUpcomingMatches } from "@/lib/services/matches";

export function useMatches() {
  return useQuery({
    queryKey: ["matches", "upcoming"],
    queryFn: getUpcomingMatches,
    staleTime: 60_000
  });
}
