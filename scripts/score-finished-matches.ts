import { loadEnvConfig } from "@next/env";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseSecretKey } from "../lib/supabase/env";

async function main() {
  loadEnvConfig(process.cwd());

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = getSupabaseSecretKey();

  if (!url || !serviceKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY");
  }

  const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });
  const { data: matches, error } = await supabase
    .from("matches")
    .select("id")
    .eq("status", "finished")
    .not("home_score", "is", null)
    .not("away_score", "is", null);

  if (error) throw error;

  for (const match of matches ?? []) {
    const { error: scoreError } = await supabase.rpc("score_finished_match", {
      target_match_id: match.id
    });

    if (scoreError) console.error(`Failed to score ${match.id}: ${scoreError.message}`);
  }

  console.log(`Processed ${matches?.length ?? 0} finalized matches`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
