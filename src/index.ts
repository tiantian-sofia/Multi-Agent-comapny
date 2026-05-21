import { createCompany } from "./company.js";
import { runMeeting } from "./meeting.js";

const DEFAULT_TOPIC =
  "We need to decide on the MVP features for our new AI-powered task management app. What should we build first?";

async function main() {
  const topic = process.argv[2] || DEFAULT_TOPIC;
  const rounds = parseInt(process.argv[3] || "3", 10);

  console.log();
  console.log("🏢 Multi-Agent Company — Tech Startup Meeting");
  console.log(`   Agents: Alice (CEO), Bob (CTO), Carol (Designer), Dave (Developer)`);
  console.log(`   Rounds: ${rounds}`);
  console.log();

  const agents = createCompany();
  await runMeeting(agents, { topic, rounds });
}

main().catch((err) => {
  console.error("Meeting failed:", err.message);
  process.exit(1);
});
