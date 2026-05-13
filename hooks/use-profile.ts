"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getCurrentProfile, updateCurrentProfile } from "@/lib/services/profile";

export function useCurrentProfile(options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: ["profile", "me"],
    queryFn: getCurrentProfile,
    enabled: options.enabled,
    staleTime: 60_000
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateCurrentProfile,
    onSuccess: (profile) => {
      queryClient.setQueryData(["profile", "me"], profile);
      void queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
    }
  });
}
