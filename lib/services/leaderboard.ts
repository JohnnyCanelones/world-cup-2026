import { createClient } from "@/lib/supabase/browser";
import type { LeaderboardEntry } from "@/lib/types";

export async function getLeaderboard() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("leaderboard_entries")
    .select("*")
    .order("rank", { ascending: true })
    .limit(100);

  if (error) throw error;
  return data as LeaderboardEntry[];
}
