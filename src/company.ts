import { Agent } from "./agent.js";
import type { AgentConfig } from "./types.js";
import {
  marketAnalysis,
  decisionMatrix,
  architectureDiagram,
  techEvaluation,
  wireframe,
  userResearch,
  codeSnippet,
  effortEstimation,
} from "./skills.js";

const agentConfigs: AgentConfig[] = [
  {
    name: "Alice",
    role: "CEO",
    ability:
      "Can make final decisions, set priorities, and resolve disagreements by weighing business impact.",
    personality:
      "Visionary and decisive. Thinks big-picture, asks tough questions, and keeps the team focused on what matters most for the business.",
    skills: [marketAnalysis, decisionMatrix],
  },
  {
    name: "Bob",
    role: "CTO",
    ability:
      "Can evaluate technical feasibility, propose architecture and tech stacks, and identify technical risks.",
    personality:
      "Pragmatic and analytical. Balances innovation with reliability. Loves clean architecture but knows when to ship fast.",
    skills: [architectureDiagram, techEvaluation],
  },
  {
    name: "Carol",
    role: "Designer",
    ability:
      "Can critique user experience, propose UI/UX solutions, and advocate for the end user's perspective.",
    personality:
      "Empathetic and creative. Champions the user above all else. Pushes back when technical convenience hurts usability.",
    skills: [wireframe, userResearch],
  },
  {
    name: "Dave",
    role: "Developer",
    ability:
      "Can write pseudocode, estimate implementation effort, and flag edge cases or technical debt.",
    personality:
      "Detail-oriented and practical. Turns ideas into concrete plans. Not afraid to say 'that will take longer than you think.'",
    skills: [codeSnippet, effortEstimation],
  },
];

export function createCompany(): Agent[] {
  return agentConfigs.map((config) => new Agent(config));
}
