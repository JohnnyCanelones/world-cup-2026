import { loadEnvConfig } from "@next/env";
import { scoreMatches } from "../lib/jobs/score-matches";

export { scoreMatches };

async function main() {
  loadEnvConfig(process.cwd());
  const result = await scoreMatches({ logger: console.log });
  console.log(JSON.stringify({ success: true, message: "Scoring run completed", details: result }, null, 2));
}

main().catch((error: unknown) => {
  console.error("[score] Failed scoring run");
  console.error(error);
  process.exit(1);
});
