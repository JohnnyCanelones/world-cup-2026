import { loadEnvConfig } from "@next/env";
import { syncMatches } from "../lib/jobs/sync-matches";

export { syncMatches };

async function main() {
  loadEnvConfig(process.cwd());
  const result = await syncMatches({ logger: console.log });
  console.log(JSON.stringify({ success: true, message: "Match sync completed", details: result }, null, 2));
}

main().catch((error: unknown) => {
  console.error("[sync] Failed match sync");
  console.error(error);
  process.exit(1);
});
