import { loadEnvConfig } from "@next/env";
import { createClient } from "@supabase/supabase-js";
import { matchSyncSchema } from "../lib/validations/prediction";

type FootballDataTeam = {
  name?: string;
  shortName?: string;
  tla?: string;
  crest?: string;
};

async function main() {
  loadEnvConfig(process.cwd());

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SECRET_KEY;
  const source = buildFixtureSource();

  if (!url || !serviceKey || !source) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY, or MATCH_SYNC_SOURCE");
  }
  console.log(url, serviceKey, source);
  const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });

  const { error: connectionError } = await supabase.from("teams").select("id").limit(1);
  if (connectionError) {
    throw new Error(
      `Supabase admin connection failed: ${connectionError.message}. Check SUPABASE_SECRET_KEY in .env.local.`
    );
  }

  async function upsertTeam(team: FootballDataTeam, groupName?: string | null) {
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

    if (error) {
      console.error(`Failed to sync team ${team.tla}: ${error.message}`);
      return null;
    }

    return data;
  }

  const response = await fetch(source, {
    headers: process.env.FOOTBALL_DATA_API_KEY
      ? { "X-Auth-Token": process.env.FOOTBALL_DATA_API_KEY }
      : undefined
  });

  logThrottleHeaders(response.headers);

  if (!response.ok) {
    throw new Error(`Fixture provider failed: ${response.status}`);
  }

  const body = await response.json();
  const matches = Array.isArray(body.matches) ? body.matches : [];
  let synced = 0;

  for (const item of matches) {
    const parsed = matchSyncSchema.safeParse({
      externalId: String(item.id),
      homeTeamCode: item.homeTeam?.tla,
      awayTeamCode: item.awayTeam?.tla,
      kickoffAt: item.utcDate,
      stage: item.stage ?? "Group Stage",
      venue: item.venue ?? null,
      status: item.status === "FINISHED" ? "finished" : "scheduled",
      homeScore: item.score?.fullTime?.home ?? null,
      awayScore: item.score?.fullTime?.away ?? null
    });

    if (!parsed.success) continue;

    const [homeTeam, awayTeam] = await Promise.all([
      upsertTeam(item.homeTeam, item.group),
      upsertTeam(item.awayTeam, item.group)
    ]);

    if (!homeTeam || !awayTeam) continue;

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

    if (error) console.error(error.message);
    else synced += 1;
  }

  console.log(`Synced ${synced} matches`);
}

function buildFixtureSource() {
  const source = process.env.MATCH_SYNC_SOURCE;
  const matchday = process.env.MATCH_SYNC_MATCHDAY;

  if (!source || !matchday) return source;

  const url = new URL(source);
  url.searchParams.set("matchday", matchday);
  return url.toString();
}

function logThrottleHeaders(headers: Headers) {
  const interestingHeaders = [
    "x-requests-available-minute",
    "x-requestcounter-reset",
    "x-ratelimit-limit",
    "x-ratelimit-remaining",
    "x-ratelimit-reset",
    "retry-after"
  ];

  const values = interestingHeaders
    .map((name) => [name, headers.get(name)] as const)
    .filter(([, value]) => value);

  if (values.length > 0) {
    console.log(`Rate limit: ${values.map(([name, value]) => `${name}=${value}`).join(", ")}`);
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
