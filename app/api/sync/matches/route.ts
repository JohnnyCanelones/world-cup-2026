import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { matchSyncSchema } from "@/lib/validations/prediction";

type FootballDataTeam = {
  name?: string;
  shortName?: string;
  tla?: string;
  crest?: string;
};

async function assertAdmin() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) return false;

  const { data } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  return data?.role === "admin";
}

export async function POST() {
  if (!(await assertAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const source = process.env.MATCH_SYNC_SOURCE;
  if (!source) {
    return NextResponse.json({ error: "MATCH_SYNC_SOURCE is not configured" }, { status: 500 });
  }

  const response = await fetch(source, {
    headers: process.env.FOOTBALL_DATA_API_KEY
      ? { "X-Auth-Token": process.env.FOOTBALL_DATA_API_KEY }
      : undefined,
    next: { revalidate: 0 }
  });

  const rateLimit = getThrottleHeaders(response.headers);

  if (!response.ok) {
    return NextResponse.json({ error: "Fixture provider request failed", rateLimit }, { status: 502 });
  }

  const body = await response.json();
  const items = Array.isArray(body.matches) ? body.matches : [];
  const supabase = createAdminClient();
  let synced = 0;

  for (const item of items) {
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

    if (!parsed.success) continue;

    const [homeTeam, awayTeam] = await Promise.all([
      upsertTeam(supabase, item.homeTeam, item.group),
      upsertTeam(supabase, item.awayTeam, item.group)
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

    if (!error) synced += 1;
  }

  return NextResponse.json({ synced, rateLimit });
}

function normalizeStatus(status?: string) {
  if (status === "FINISHED") return "finished";
  if (status === "LIVE" || status === "IN_PLAY" || status === "PAUSED") return "live";
  if (status === "POSTPONED") return "postponed";
  return "scheduled";
}

function getThrottleHeaders(headers: Headers) {
  return {
    requestsAvailableMinute: headers.get("x-requests-available-minute"),
    requestCounterReset: headers.get("x-requestcounter-reset"),
    rateLimitLimit: headers.get("x-ratelimit-limit"),
    rateLimitRemaining: headers.get("x-ratelimit-remaining"),
    rateLimitReset: headers.get("x-ratelimit-reset"),
    retryAfter: headers.get("retry-after")
  };
}

async function upsertTeam(
  supabase: ReturnType<typeof createAdminClient>,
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
  return data;
}
