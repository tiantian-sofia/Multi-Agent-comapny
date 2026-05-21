import type Anthropic from "@anthropic-ai/sdk";

export interface Skill {
  name: string;
  description: string;
  tool: Anthropic.Tool;
  execute: (input: Record<string, unknown>) => Promise<string>;
}

export interface AgentConfig {
  name: string;
  role: string;
  ability: string;
  personality: string;
  skills: Skill[];
}

export interface Message {
  speaker: string;
  content: string;
  round: number;
  toolUsed?: string;
}

export interface MeetingConfig {
  topic: string;
  rounds: number;
}
