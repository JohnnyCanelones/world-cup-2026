import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { scorePrediction } from "@/lib/scoring/engine";
import { getSupabaseSecretKey } from "@/lib/supabase/env";

type ScoreLogger = (message: string) => void;

type FinishedMatchRow = {
  id: string;
  home_score: number;
  away_score: number;
};

type PredictionRow = {
  id: string;
  user_id: string;
  match_id: string;
  home_score: number;
  away_score: number;
  points_awarded: number;
  exact_score: boolean;
  correct_outcome: boolean;
  scored_at: string | null;
};

type PredictionUpdate = {
  id: string;
  points_awarded: number;
  exact_score: boolean;
  correct_outcome: boolean;
  scored_at: string;
};

type PredictionBatchUpdatePayload = PredictionUpdate;

type ProfileTotal = {
  id: string;
  total_points: number;
  current_total_points: number;
  rank: number | null;
};

type ProfileLeaderboardUpdate = {
  id: string;
  total_points: number;
  rank: number;
};

export type ScoreMatchesOptions = {
  externalIdPrefix?: string;
  logger?: ScoreLogger;
};

export type ScoreMatchesResult = {
  externalIdPrefix: string | null;
  finishedMatches: number;
  predictionsChecked: number;
  predictionsUpdated: number;
  profilesUpdated: number;
  durationMs: number;
  logs: string[];
};

const PAGE_SIZE = 500;

export async function scoreMatches(options: ScoreMatchesOptions = {}): Promise<ScoreMatchesResult> {
  const logs: string[] = [];
  const log = (message: string) => {
    logs.push(message);
    options.logger?.(message);
  };
  const startedAt = Date.now();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = getSupabaseSecretKey();
  const externalIdPrefix = options.externalIdPrefix ?? process.env.SCORE_MATCH_EXTERNAL_ID_PREFIX;

  if (!supabaseUrl || !secretKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY");
  }

  const supabase = createClient(supabaseUrl, secretKey, {
    auth: {
      persistSession: false
    }
  });

  log("[score] Starting finished-match scoring run");
  if (externalIdPrefix) {
    log(`[score] Filtering matches by external_id prefix: ${externalIdPrefix}`);
  }

  const matches = await fetchFinishedMatches(supabase, externalIdPrefix);
  log(`[score] Finished matches with final scores: ${matches.length}`);

  let totalPredictions = 0;
  let totalChangedPredictions = 0;

  for (const match of matches) {
    const predictions = await fetchPredictionsForMatch(supabase, match.id);
    totalPredictions += predictions.length;

    if (predictions.length === 0) {
      log(`[score] Match ${match.id}: no predictions`);
      continue;
    }

    const updates = buildPredictionUpdates(match, predictions);
    if (updates.length === 0) {
      log(`[score] Match ${match.id}: ${predictions.length} predictions already scored`);
      continue;
    }

    totalChangedPredictions += updates.length;
    await updatePredictions(supabase, updates);
    log(`[score] Match ${match.id}: ${predictions.length} predictions checked, ${updates.length} updated`);
  }

  log(`[score] Predictions checked: ${totalPredictions}`);
  log(`[score] Predictions updated: ${totalChangedPredictions}`);

  const totalProfilesUpdated = await recalculateLeaderboard(supabase, log);
  const durationMs = Date.now() - startedAt;
  log(`[score] Profiles updated: ${totalProfilesUpdated}`);
  log(`[score] Completed in ${durationMs}ms`);

  return {
    externalIdPrefix: externalIdPrefix ?? null,
    finishedMatches: matches.length,
    predictionsChecked: totalPredictions,
    predictionsUpdated: totalChangedPredictions,
    profilesUpdated: totalProfilesUpdated,
    durationMs,
    logs
  };
}

async function fetchFinishedMatches(supabase: SupabaseClient, externalIdPrefix?: string) {
  const rows: FinishedMatchRow[] = [];
  let from = 0;

  while (true) {
    let query = supabase
      .from("matches")
      .select("id, external_id, home_score, away_score")
      .eq("status", "finished")
      .not("home_score", "is", null)
      .not("away_score", "is", null)
      .order("kickoff_at", { ascending: true });

    if (externalIdPrefix) {
      query = query.like("external_id", `${externalIdPrefix}%`);
    }

    const { data, error } = await query.range(from, from + PAGE_SIZE - 1);

    if (error) throw error;
    rows.push(...((data ?? []) as FinishedMatchRow[]));

    if (!data || data.length < PAGE_SIZE) break;
    from += PAGE_SIZE;
  }

  return rows;
}

async function fetchPredictionsForMatch(supabase: SupabaseClient, matchId: string) {
  const rows: PredictionRow[] = [];
  let from = 0;

  while (true) {
    const { data, error } = await supabase
      .from("predictions")
      .select("id, user_id, match_id, home_score, away_score, points_awarded, exact_score, correct_outcome, scored_at")
      .eq("match_id", matchId)
      .order("id", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);

    if (error) throw error;
    rows.push(...((data ?? []) as PredictionRow[]));

    if (!data || data.length < PAGE_SIZE) break;
    from += PAGE_SIZE;
  }

  return rows;
}

function buildPredictionUpdates(match: FinishedMatchRow, predictions: PredictionRow[]) {
  const scoredAt = new Date().toISOString();

  return predictions.flatMap((prediction): PredictionUpdate[] => {
    const score = scorePrediction(prediction, {
      home_score: match.home_score,
      away_score: match.away_score
    });

    const alreadyCurrent =
      prediction.points_awarded === score.points &&
      prediction.exact_score === score.exactScore &&
      prediction.correct_outcome === score.correctOutcome &&
      prediction.scored_at !== null;

    if (alreadyCurrent) return [];

    return [
      {
        id: prediction.id,
        points_awarded: score.points,
        exact_score: score.exactScore,
        correct_outcome: score.correctOutcome,
        scored_at: scoredAt
      }
    ];
  });
}

async function updatePredictions(supabase: SupabaseClient, updates: PredictionUpdate[]) {
  for (let index = 0; index < updates.length; index += PAGE_SIZE) {
    const chunk = updates.slice(index, index + PAGE_SIZE);
    const { error } = await supabase.rpc("batch_update_prediction_scores", {
      updates: chunk satisfies PredictionBatchUpdatePayload[]
    });

    if (error) {
      throw new Error(
        `batch_update_prediction_scores failed: ${error.message}. Apply supabase/migrations/005_batch_score_updates.sql.`
      );
    }
  }
}

async function recalculateLeaderboard(supabase: SupabaseClient, log: ScoreLogger) {
  const totals = await fetchProfileTotals(supabase);
  const rankedTotals = applyDenseRanks(totals);
  const changedProfiles = rankedTotals.filter((profile) => {
    const original = totals.find((item) => item.id === profile.id);
    return original?.current_total_points !== profile.total_points || original?.rank !== profile.rank;
  });

  log(`[score] Profiles checked for leaderboard: ${rankedTotals.length}`);
  log(`[score] Profiles needing leaderboard update: ${changedProfiles.length}`);

  let updated = 0;

  for (let index = 0; index < changedProfiles.length; index += PAGE_SIZE) {
    const chunk = changedProfiles.slice(index, index + PAGE_SIZE).map(toProfileUpdate);
    const { data, error } = await supabase.rpc("batch_update_profile_leaderboard", {
      updates: chunk
    });

    if (error) {
      throw new Error(
        `batch_update_profile_leaderboard failed: ${error.message}. Apply supabase/migrations/005_batch_score_updates.sql.`
      );
    }

    updated += typeof data === "number" ? data : chunk.length;
  }

  return updated;
}

async function fetchProfileTotals(supabase: SupabaseClient) {
  const totalsByUser = new Map<string, number>();
  let predictionsFrom = 0;

  while (true) {
    const { data, error } = await supabase
      .from("predictions")
      .select("user_id, points_awarded")
      .order("user_id", { ascending: true })
      .range(predictionsFrom, predictionsFrom + PAGE_SIZE - 1);

    if (error) throw error;

    for (const prediction of (data ?? []) as Array<{ user_id: string; points_awarded: number }>) {
      totalsByUser.set(
        prediction.user_id,
        (totalsByUser.get(prediction.user_id) ?? 0) + prediction.points_awarded
      );
    }

    if (!data || data.length < PAGE_SIZE) break;
    predictionsFrom += PAGE_SIZE;
  }

  const profiles: ProfileTotal[] = [];
  let from = 0;

  while (true) {
    const { data, error } = await supabase
      .from("profiles")
      .select("id, total_points, rank")
      .order("created_at", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);

    if (error) throw error;

    profiles.push(
      ...((data ?? []) as ProfileTotal[]).map((profile) => ({
        id: profile.id,
        total_points: totalsByUser.get(profile.id) ?? 0,
        current_total_points: profile.total_points,
        rank: profile.rank
      }))
    );

    if (!data || data.length < PAGE_SIZE) break;
    from += PAGE_SIZE;
  }

  return profiles;
}

function applyDenseRanks(profiles: ProfileTotal[]) {
  const sortedProfiles = [...profiles].sort((a, b) => {
    if (b.total_points !== a.total_points) return b.total_points - a.total_points;
    return a.id.localeCompare(b.id);
  });

  let currentRank = 0;
  let previousPoints: number | null = null;

  return sortedProfiles.map((profile) => {
    if (previousPoints === null || profile.total_points !== previousPoints) {
      currentRank += 1;
      previousPoints = profile.total_points;
    }

    return {
      ...profile,
      rank: currentRank
    };
  });
}

function toProfileUpdate(profile: ProfileTotal): ProfileLeaderboardUpdate {
  return {
    id: profile.id,
    total_points: profile.total_points,
    rank: profile.rank ?? 1
  };
}
