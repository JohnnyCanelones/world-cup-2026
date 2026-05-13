import { createClient } from "@/lib/supabase/browser";
import type { Match } from "@/lib/types";

export async function getUpcomingMatches() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("matches")
    .select(
      "*, home_team:teams!matches_home_team_id_fkey(*), away_team:teams!matches_away_team_id_fkey(*)"
    )
    .neq("status", "finished")
    .order("kickoff_at", { ascending: true })
    .limit(24);

  if (error) throw error;
  return data as Match[];
}

export async function getFinishedMatches() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("matches")
    .select(
      "*, home_team:teams!matches_home_team_id_fkey(*), away_team:teams!matches_away_team_id_fkey(*)"
    )
    .eq("status", "finished")
    .order("kickoff_at", { ascending: false })
    .limit(48);

  if (error) throw error;
  return data as Match[];
}

export async function getAdminMatches() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("matches")
    .select(
      "*, home_team:teams!matches_home_team_id_fkey(*), away_team:teams!matches_away_team_id_fkey(*)"
    )
    .order("kickoff_at", { ascending: true });

  if (error) throw error;
  return data as Match[];
}
