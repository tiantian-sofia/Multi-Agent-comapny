import Anthropic from "@anthropic-ai/sdk";
import type { AgentConfig, Message, Skill } from "./types.js";

const client = new Anthropic();
const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6-20250514";

export class Agent {
  readonly name: string;
  readonly role: string;
  readonly ability: string;
  readonly skills: Skill[];
  private systemPrompt: string;

  constructor(config: AgentConfig) {
    this.name = config.name;
    this.role = config.role;
    this.ability = config.ability;
    this.skills = config.skills;

    const skillList = config.skills
      .map((s) => `  - ${s.name}: ${s.description}`)
      .join("\n");

    this.systemPrompt = [
      `You are ${config.name}, the ${config.role} of a tech startup.`,
      `Personality: ${config.personality}`,
      `Your special ability: ${config.ability}`,
      "",
      `You have the following tools available:\n${skillList}`,
      "",
      "You are in a team meeting. Speak naturally and concisely (2-4 sentences).",
      "Stay in character. Reference other team members' points when relevant.",
      "Use your tools when they would add concrete value to the discussion — don't just talk about what you could do, actually use them.",
      "Do NOT prefix your response with your name — just speak directly.",
    ].join("\n");
  }

  async respond(transcript: Message[]): Promise<{ text: string; toolUsed?: string }> {
    const conversationFormatted = transcript
      .map((m) => {
        const toolTag = m.toolUsed ? ` [used tool: ${m.toolUsed}]` : "";
        return `[${m.speaker}]${toolTag}: ${m.content}`;
      })
      .join("\n\n");

    const userMessage =
      transcript.length === 0
        ? "The meeting just started. Give your opening thoughts on the topic."
        : `Here is the meeting transcript so far:\n\n${conversationFormatted}\n\nNow give your response as ${this.name}. Build on what others have said.`;

    const tools = this.skills.map((s) => s.tool);

    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 1024,
      system: this.systemPrompt,
      tools,
      messages: [{ role: "user", content: userMessage }],
    });

    // Process response — handle text and tool_use blocks
    let text = "";
    let toolUsed: string | undefined;
    let toolResult = "";

    for (const block of response.content) {
      if (block.type === "text") {
        text += block.text;
      } else if (block.type === "tool_use") {
        const skill = this.skills.find((s) => s.name === block.name);
        if (skill) {
          toolUsed = skill.name;
          toolResult = await skill.execute(block.input as Record<string, unknown>);
        }
      }
    }

    // If a tool was used, make a follow-up call with the result as context
    if (toolUsed && toolResult) {
      const followUp = await client.messages.create({
        model: MODEL,
        max_tokens: 500,
        system: this.systemPrompt,
        messages: [
          {
            role: "user",
            content: `${userMessage}\n\nYou just used your [${toolUsed}] tool and got this result:\n\n${toolResult}\n\nNow respond to the meeting, incorporating what you learned from the tool. Speak concisely (2-4 sentences). Do NOT just repeat the tool output — synthesize the key insight for the team.`,
          },
        ],
      });

      let finalText = "";
      for (const block of followUp.content) {
        if (block.type === "text") {
          finalText += block.text;
        }
      }

      return {
        text: finalText || text,
        toolUsed,
      };
    }

    return { text: text || "(no response)", toolUsed };
  }
}
