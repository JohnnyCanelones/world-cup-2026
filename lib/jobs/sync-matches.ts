import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseSecretKey } from "@/lib/supabase/env";
import { matchSyncSchema } from "@/lib/validations/prediction";

type FootballDataTeam = {
  name?: string;
  shortName?: string;
  tla?: string;
  crest?: string;
};

type SyncLogger = (message: string) => void;

export type SyncMatchesResult = {
  source: string;
  totalReceived: number;
  synced: number;
  skipped: number;
  rateLimit: Record<string, string | null>;
  durationMs: number;
  logs: string[];
};

export async function syncMatches(options: { logger?: SyncLogger } = {}): Promise<SyncMatchesResult> {
  const logs: string[] = [];
  const log = (message: string) => {
    logs.push(message);
    options.logger?.(message);
  };
  const startedAt = Date.now();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = getSupabaseSecretKey();
  const source = buildFixtureSource();

  if (!supabaseUrl || !secretKey || !source) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY, or MATCH_SYNC_SOURCE");
  }

  const supabase = createClient(supabaseUrl, secretKey, {
    auth: { persistSession: false }
  });

  const { error: connectionError } = await supabase.from("teams").select("id").limit(1);
  if (connectionError) {
    throw new Error(`Supabase admin connection failed: ${connectionError.message}`);
  }

  log(`[sync] Fetching fixtures from ${source}`);
  const response = await fetch(source, {
    headers: process.env.FOOTBALL_DATA_API_KEY
      ? { "X-Auth-Token": process.env.FOOTBALL_DATA_API_KEY }
      : undefined,
    cache: "no-store"
  });
  const rateLimit = getThrottleHeaders(response.headers);
  logThrottleHeaders(rateLimit, log);

  if (!response.ok) {
    throw new Error(`Fixture provider failed: ${response.status} ${response.statusText}`);
  }

  const body = await response.json();
  const matches = Array.isArray(body.matches) ? body.matches : [];
  let synced = 0;
  let skipped = 0;

  for (const item of matches) {
    const parsed = matchSyncSchema.safeParse({
      externalId: String(item.id),
      homeTeamCode: item.homeTeam?.tla,
      awayTeamCode: item.awayTeam?.tla,
      kickoffAt: item.utcDate,
      stage: item.stage ?? "Group Stage",
      venue: item.venue ?? null,
      status: normalizeStatus(item.status),
      homeScore: item.score?.fullTime?.home ?? null,
      awayScore: item.score?.fullTime?.away ?? null
    });

    if (!parsed.success) {
      skipped += 1;
      log(`[sync] Skipped invalid match ${item.id ?? "unknown"}`);
      continue;
    }

    const [homeTeam, awayTeam] = await Promise.all([
      upsertTeam(supabase, item.homeTeam, item.group),
      upsertTeam(supabase, item.awayTeam, item.group)
    ]);

    if (!homeTeam || !awayTeam) {
      skipped += 1;
      log(`[sync] Skipped match ${parsed.data.externalId}: team sync failed`);
      continue;
    }

    const { error } = await supabase.from("matches").upsert(
      {
        external_id: parsed.data.externalId,
        home_team_id: homeTeam.id,
        away_team_id: awayTeam.id,
        kickoff_at: parsed.data.kickoffAt,
        locked_at: parsed.data.kickoffAt,
        stage: parsed.data.stage,
        venue: parsed.data.venue,
        status: parsed.data.status,
        home_score: parsed.data.homeScore,
        away_score: parsed.data.awayScore
      },
      { onConflict: "external_id" }
    );

    if (error) {
      skipped += 1;
      log(`[sync] Failed match ${parsed.data.externalId}: ${error.message}`);
    } else {
      synced += 1;
    }
  }

  const durationMs = Date.now() - startedAt;
  log(`[sync] Completed: ${synced} synced, ${skipped} skipped, ${matches.length} received`);

  return {
    source,
    totalReceived: matches.length,
    synced,
    skipped,
    rateLimit,
    durationMs,
    logs
  };
}

function buildFixtureSource() {
  const source = process.env.MATCH_SYNC_SOURCE;
  const matchday = process.env.MATCH_SYNC_MATCHDAY;

  if (!source || !matchday) return source;

  const url = new URL(source);
  url.searchParams.set("matchday", matchday);
  return url.toString();
}

async function upsertTeam(
  supabase: SupabaseClient,
  team: FootballDataTeam,
  groupName?: string | null
) {
  if (!team.tla) return null;

  const { data, error } = await supabase
    .from("teams")
    .upsert(
      {
        fifa_code: team.tla,
        name: team.name ?? team.shortName ?? team.tla,
        flag_url: team.crest ?? null,
        group_name: groupName ?? null
      },
      { onConflict: "fifa_code" }
    )
    .select("id")
    .single();

  if (error) return null;
  return data as { id: string };
}

function normalizeStatus(status?: string) {
  if (status === "FINISHED") return "finished";
  if (status === "LIVE" || status === "IN_PLAY" || status === "PAUSED") return "live";
  if (status === "POSTPONED") return "postponed";
  return "scheduled";
}

function getThrottleHeaders(headers: Headers) {
  return {
    "x-requests-available-minute": headers.get("x-requests-available-minute"),
    "x-requestcounter-reset": headers.get("x-requestcounter-reset"),
    "x-ratelimit-limit": headers.get("x-ratelimit-limit"),
    "x-ratelimit-remaining": headers.get("x-ratelimit-remaining"),
    "x-ratelimit-reset": headers.get("x-ratelimit-reset"),
    "retry-after": headers.get("retry-after")
  };
}

function logThrottleHeaders(rateLimit: Record<string, string | null>, log: SyncLogger) {
  const values = Object.entries(rateLimit).filter(([, value]) => value);
  if (values.length > 0) {
    log(`[sync] Rate limit: ${values.map(([name, value]) => `${name}=${value}`).join(", ")}`);
  }
}
