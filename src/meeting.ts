import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import type { Agent } from "./agent.js";
import type { Message, MeetingConfig } from "./types.js";

function shuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export async function runMeeting(
  agents: Agent[],
  config: MeetingConfig
): Promise<Message[]> {
  const transcript: Message[] = [];

  console.log("═".repeat(60));
  console.log(`  MEETING TOPIC: ${config.topic}`);
  console.log("═".repeat(60));
  console.log();

  for (let round = 1; round <= config.rounds; round++) {
    console.log(`── Round ${round} ${"─".repeat(45)}`);
    console.log();

    // Shuffle order each round to avoid positional bias
    const order = shuffle(agents);

    for (const agent of order) {
      // Build context: the topic + all prior messages
      const contextMessages: Message[] = [
        { speaker: "Facilitator", content: `Meeting topic: ${config.topic}`, round: 0 },
        ...transcript,
      ];

      const { text, toolUsed } = await agent.respond(contextMessages);

      const message: Message = {
        speaker: `${agent.name} (${agent.role})`,
        content: text,
        round,
        toolUsed,
      };

      transcript.push(message);

      if (toolUsed) {
        console.log(`  🔧 ${message.speaker} used [${toolUsed}]:`);
      } else {
        console.log(`  💬 ${message.speaker}:`);
      }
      console.log(`     ${text.replace(/\n/g, "\n     ")}`);
      console.log();
    }
  }

  console.log("═".repeat(60));
  console.log("  MEETING CONCLUDED");
  console.log("═".repeat(60));

  // Write transcript to log file
  const logsDir = join(process.cwd(), "logs");
  mkdirSync(logsDir, { recursive: true });

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const logPath = join(logsDir, `meeting-${timestamp}.log`);

  const lines: string[] = [
    "=".repeat(60),
    `  MEETING TOPIC: ${config.topic}`,
    `  DATE: ${new Date().toISOString()}`,
    `  ROUNDS: ${config.rounds}`,
    "=".repeat(60),
    "",
  ];

  for (const msg of transcript) {
    if (msg.round !== transcript[transcript.indexOf(msg) - 1]?.round) {
      lines.push(`-- Round ${msg.round} ${"--".repeat(22)}`);
      lines.push("");
    }
    const toolTag = msg.toolUsed ? ` [used: ${msg.toolUsed}]` : "";
    lines.push(`  [${msg.speaker}]${toolTag}:`);
    lines.push(`     ${msg.content.replace(/\n/g, "\n     ")}`);
    lines.push("");
  }

  lines.push("=".repeat(60));
  lines.push("  MEETING CONCLUDED");
  lines.push("=".repeat(60));

  writeFileSync(logPath, lines.join("\n"), "utf-8");
  console.log(`\n  📄 Log saved to: ${logPath}`);

  return transcript;
}
