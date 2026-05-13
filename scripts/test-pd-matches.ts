import { loadEnvConfig } from "@next/env";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseSecretKey } from "../lib/supabase/env";

type FootballDataMatch = {
  id: number;
  utcDate: string;
  status: string;
  matchday: number;
  stage: string;
  homeTeam?: {
    id?: number;
    name?: string;
    shortName?: string;
    tla?: string;
    crest?: string;
  };
  awayTeam?: {
    id?: number;
    name?: string;
    shortName?: string;
    tla?: string;
    crest?: string;
  };
  score?: {
    fullTime?: {
      home: number | null;
      away: number | null;
    };
  };
};

type FootballDataMatchesResponse = {
  resultSet?: {
    count?: number;
    first?: string;
    last?: string;
    played?: number;
  };
  competition?: {
    name?: string;
    code?: string;
  };
  matches?: FootballDataMatch[];
};

const PD_MATCHDAY_36_URL = "https://api.football-data.org/v4/competitions/PD/matches?matchday=36";

async function main() {
  loadEnvConfig(process.cwd());

  const token = process.env.FOOTBALL_DATA_API_KEY;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseSecretKey = getSupabaseSecretKey();

  if (!token) {
    throw new Error("Missing FOOTBALL_DATA_API_KEY in .env.local");
  }
  if (!supabaseUrl || !supabaseSecretKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY in .env.local");
  }

  const supabase = createClient<any>(supabaseUrl, supabaseSecretKey, {
    auth: {
      persistSession: false
    }
  });

  const response = await fetch(PD_MATCHDAY_36_URL, {
    headers: {
      "X-Auth-Token": token
    }
  });

  logThrottleHeaders(response.headers);

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`football-data request failed: ${response.status} ${response.statusText}\n${body}`);
  }

  const body = (await response.json()) as FootballDataMatchesResponse;
  const matches = body.matches ?? [];

  console.log(`Competición: ${body.competition?.name ?? "PD"} (${body.competition?.code ?? "PD"})`);
  console.log(`Partidos: ${body.resultSet?.count ?? matches.length}`);
  console.log(`Rango: ${body.resultSet?.first ?? "-"} -> ${body.resultSet?.last ?? "-"}`);
  console.log(`Jugados: ${body.resultSet?.played ?? 0}`);
  console.log("");

  let inserted = 0;
  let skipped = 0;

  for (const match of matches) {
    const home = formatTeam(match.homeTeam);
    const away = formatTeam(match.awayTeam);
    const score = formatScore(match);

    console.log(
      `${match.id} | J${match.matchday} | ${match.status} | ${match.utcDate} | ${home} ${score} ${away}`
    );

    const [homeTeam, awayTeam] = await Promise.all([
      upsertTeam(supabase, match.homeTeam),
      upsertTeam(supabase, match.awayTeam)
    ]);

    if (!homeTeam || !awayTeam) {
      skipped += 1;
      continue;
    }

    const { error } = await supabase.from("matches").upsert(
      {
        external_id: `PD:${match.id}`,
        home_team_id: homeTeam.id,
        away_team_id: awayTeam.id,
        kickoff_at: match.utcDate,
        locked_at: match.utcDate,
        stage: `PD_MATCHDAY_${match.matchday}`,
        venue: null,
        status: normalizeStatus(match.status),
        home_score: match.score?.fullTime?.home ?? null,
        away_score: match.score?.fullTime?.away ?? null
      },
      { onConflict: "external_id" }
    );

    if (error) {
      skipped += 1;
      console.error(`No se pudo insertar partido ${match.id}: ${error.message}`);
      continue;
    }

    inserted += 1;
  }

  console.log("");
  console.log(`Insertados/actualizados: ${inserted}`);
  console.log(`Saltados: ${skipped}`);
}

async function upsertTeam(
  supabase: ReturnType<typeof createClient<any>>,
  team: FootballDataMatch["homeTeam"]
) {
  if (!team?.tla) return null;

  const { data, error } = await supabase
    .from("teams")
    .upsert(
      {
        fifa_code: `PD-${team.tla}`,
        name: team.name ?? team.shortName ?? team.tla,
        flag_url: team.crest ?? null,
        group_name: "LaLiga"
      },
      { onConflict: "fifa_code" }
    )
    .select("id")
    .single();

  if (error) {
    console.error(`No se pudo insertar equipo ${team.tla}: ${error.message}`);
    return null;
  }

  return data;
}

function formatTeam(team: FootballDataMatch["homeTeam"]) {
  if (!team) return "TBD";
  return `${team.shortName ?? team.name ?? "TBD"}${team.tla ? ` (${team.tla})` : ""}`;
}

function formatScore(match: FootballDataMatch) {
  const home = match.score?.fullTime?.home;
  const away = match.score?.fullTime?.away;

  if (home === null || home === undefined || away === null || away === undefined) {
    return "vs";
  }

  return `${home}-${away}`;
}

function normalizeStatus(status: string) {
  if (status === "FINISHED") return "finished";
  if (status === "LIVE" || status === "IN_PLAY" || status === "PAUSED") return "live";
  if (status === "POSTPONED") return "postponed";
  return "scheduled";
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
