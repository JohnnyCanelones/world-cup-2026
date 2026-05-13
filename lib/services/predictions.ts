import { createClient } from "@/lib/supabase/browser";
import { isPredictionLocked } from "@/lib/prediction-lock";
import { predictionSchema, type PredictionInput } from "@/lib/validations/prediction";
import type { Prediction, PredictionWithMatch } from "@/lib/types";

export async function getMyPredictions() {
  const supabase = createClient();
  const { data, error } = await supabase.from("predictions").select("*");

  if (error) throw error;
  return data as Prediction[];
}

export async function getMyPredictionsWithMatches() {
  const supabase = createClient();
  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError) throw authError;
  if (!user) return [];

  const { data, error } = await supabase
    .from("predictions")
    .select(
      "*, match:matches(*, home_team:teams!matches_home_team_id_fkey(*), away_team:teams!matches_away_team_id_fkey(*))"
    )
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  if (error) throw error;
  return data as PredictionWithMatch[];
}

export async function upsertPrediction(input: PredictionInput) {
  const payload = predictionSchema.parse(input);
  const supabase = createClient();
  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError) throw authError;
  if (!user) throw new Error("Debes iniciar sesión para hacer predicciones.");

  const { data: match, error: matchError } = await supabase
    .from("matches")
    .select("id, locked_at")
    .eq("id", payload.matchId)
    .single();

  if (matchError) throw matchError;
  if (isPredictionLocked(match.locked_at)) {
    throw new Error("Las predicciones de este partido ya están bloqueadas.");
  }

  const { data, error } = await supabase
    .from("predictions")
    .upsert(
      {
        user_id: user.id,
        match_id: payload.matchId,
        home_score: payload.homeScore,
        away_score: payload.awayScore,
        updated_at: new Date().toISOString()
      },
      { onConflict: "user_id,match_id" }
    )
    .select()
    .single();

  if (error) throw error;
  return data as Prediction;
}
