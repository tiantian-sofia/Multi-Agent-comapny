import Anthropic from "@anthropic-ai/sdk";
import type { Skill } from "./types.js";

const client = new Anthropic();
const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6-20250514";

async function ask(prompt: string): Promise<string> {
  const res = await client.messages.create({
    model: MODEL,
    max_tokens: 800,
    messages: [{ role: "user", content: prompt }],
  });
  const block = res.content[0];
  return block.type === "text" ? block.text : "(no output)";
}

async function webSearch(query: string): Promise<string> {
  try {
    const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; research-bot)" },
    });
    const html = await res.text();
    // Extract result snippets from DuckDuckGo HTML
    const snippets = [...html.matchAll(/<a class="result__snippet"[^>]*>(.*?)<\/a>/gs)]
      .slice(0, 5)
      .map((m, i) => `${i + 1}. ${m[1].replace(/<[^>]+>/g, "").trim()}`)
      .join("\n");
    return snippets || "No search results found.";
  } catch {
    return "Web search unavailable.";
  }
}

// ── CEO Skills ──────────────────────────────────────────

export const marketAnalysis: Skill = {
  name: "market_analysis",
  description: "Search the web and analyze market trends, competitors, and opportunities.",
  tool: {
    name: "market_analysis",
    description:
      "Search the web and analyze market trends, competitors, and opportunities. Use this when evaluating a market, sizing an opportunity, or comparing competitors.",
    input_schema: {
      type: "object" as const,
      properties: {
        domain: {
          type: "string",
          description: "The market domain or industry to analyze (e.g. 'AI task management apps')",
        },
        focus: {
          type: "string",
          enum: ["trends", "competitors", "opportunities", "risks"],
          description: "What aspect to focus the analysis on",
        },
      },
      required: ["domain", "focus"],
    },
  },
  async execute(input) {
    const { domain, focus } = input as { domain: string; focus: string };
    const searchResults = await webSearch(`${domain} ${focus} 2025 2026`);
    return await ask(
      `You are a market analyst. Based on this web research and your knowledge, provide a concise ${focus} analysis for the "${domain}" market.\n\nWeb research results:\n${searchResults}\n\nFormat: Use bullet points. Be specific with names, numbers, and data points. Keep it under 200 words.`
    );
  },
};

export const decisionMatrix: Skill = {
  name: "decision_matrix",
  description: "Create a weighted decision matrix with reasoned scoring to compare options.",
  tool: {
    name: "decision_matrix",
    description:
      "Create a weighted decision matrix to compare options. Use when the team needs to make a structured decision between alternatives.",
    input_schema: {
      type: "object" as const,
      properties: {
        decision: {
          type: "string",
          description: "The decision to be made",
        },
        options: {
          type: "array",
          items: { type: "string" },
          description: "The options to compare (2-4 options)",
        },
        criteria: {
          type: "array",
          items: { type: "string" },
          description: "Evaluation criteria (e.g. 'cost', 'speed', 'impact')",
        },
      },
      required: ["decision", "options", "criteria"],
    },
  },
  async execute(input) {
    const { decision, options, criteria } = input as {
      decision: string;
      options: string[];
      criteria: string[];
    };
    return await ask(
      `You are a strategic decision analyst. Create a decision matrix for: "${decision}"\n\nOptions: ${options.join(", ")}\nCriteria: ${criteria.join(", ")}\n\nFor each option, score each criterion from 1-5 with a brief justification. Show a table, compute totals, and give a clear recommendation with reasoning. Be objective and specific.`
    );
  },
};

// ── CTO Skills ──────────────────────────────────────────

export const architectureDiagram: Skill = {
  name: "architecture_diagram",
  description: "Generate a system architecture diagram with component descriptions.",
  tool: {
    name: "architecture_diagram",
    description:
      "Generate a text-based system architecture diagram. Use when proposing or evaluating technical architecture.",
    input_schema: {
      type: "object" as const,
      properties: {
        system: {
          type: "string",
          description: "The system or feature to diagram",
        },
        style: {
          type: "string",
          enum: ["high-level", "detailed"],
          description: "Level of detail for the diagram",
        },
      },
      required: ["system"],
    },
  },
  async execute(input) {
    const { system, style } = input as { system: string; style?: string };
    return await ask(
      `You are a software architect. Create a ${style || "high-level"} ASCII architecture diagram for: "${system}"\n\nUse box-drawing characters (┌─┐│└┘▶▼) to draw the diagram. Label each component clearly. Below the diagram, add a brief description of each component and how data flows between them. Keep it practical and production-ready.`
    );
  },
};

export const techEvaluation: Skill = {
  name: "tech_evaluation",
  description: "Research and evaluate a technology for fitness in the project.",
  tool: {
    name: "tech_evaluation",
    description:
      "Research and evaluate a technology, framework, or tool for fitness in the project. Use when comparing tech choices.",
    input_schema: {
      type: "object" as const,
      properties: {
        technology: {
          type: "string",
          description: "The technology to evaluate (e.g. 'React Native', 'PostgreSQL')",
        },
        useCase: {
          type: "string",
          description: "What it would be used for in the project",
        },
      },
      required: ["technology", "useCase"],
    },
  },
  async execute(input) {
    const { technology, useCase } = input as { technology: string; useCase: string };
    const searchResults = await webSearch(`${technology} pros cons review 2025`);
    return await ask(
      `You are a senior engineer evaluating "${technology}" for use case: "${useCase}".\n\nWeb research:\n${searchResults}\n\nProvide:\n1. Pros (3-4 specific points)\n2. Cons (3-4 specific points)\n3. Alternatives worth considering\n4. Verdict: RECOMMENDED / CAUTIOUS / NOT RECOMMENDED with confidence score (1-10)\n\nBe specific — mention version numbers, benchmarks, ecosystem details. Under 200 words.`
    );
  },
};

// ── Designer Skills ─────────────────────────────────────

export const wireframe: Skill = {
  name: "wireframe",
  description: "Generate a text-based wireframe for a UI component or screen.",
  tool: {
    name: "wireframe",
    description:
      "Generate a text-based wireframe for a UI screen or component. Use when proposing or discussing UI layouts.",
    input_schema: {
      type: "object" as const,
      properties: {
        screen: {
          type: "string",
          description: "The screen or component to wireframe (e.g. 'task list view', 'onboarding flow')",
        },
        platform: {
          type: "string",
          enum: ["mobile", "desktop", "both"],
          description: "Target platform",
        },
      },
      required: ["screen"],
    },
  },
  async execute(input) {
    const { screen, platform } = input as { screen: string; platform?: string };
    return await ask(
      `You are a UX designer. Create an ASCII wireframe for: "${screen}" (${platform || "mobile"} platform).\n\nUse box-drawing characters to draw a realistic screen layout. Include:\n- Navigation/header\n- Main content area with realistic placeholder content\n- Interactive elements (buttons, inputs, toggles)\n- Footer/bottom nav if appropriate\n\nAfter the wireframe, list 2-3 key UX decisions you made and why.`
    );
  },
};

export const userResearch: Skill = {
  name: "user_research",
  description: "Search the web for real user research data and synthesize findings.",
  tool: {
    name: "user_research",
    description:
      "Research user needs, behaviors, and pain points for a given topic. Use when advocating for user needs or validating design decisions.",
    input_schema: {
      type: "object" as const,
      properties: {
        topic: {
          type: "string",
          description: "The research topic or user scenario to analyze",
        },
        method: {
          type: "string",
          enum: ["persona", "survey", "interview", "usability_test"],
          description: "Research method to apply",
        },
      },
      required: ["topic"],
    },
  },
  async execute(input) {
    const { topic, method } = input as { topic: string; method?: string };
    const searchResults = await webSearch(`${topic} user research UX statistics`);
    return await ask(
      `You are a UX researcher. Based on this web research and your expertise, create a ${method || "persona"} deliverable for: "${topic}".\n\nWeb research:\n${searchResults}\n\nMake it realistic and actionable. Include specific data points, quotes, and behavioral insights. Format it as a professional research deliverable. Under 250 words.`
    );
  },
};

// ── Developer Skills ────────────────────────────────────

export const codeSnippet: Skill = {
  name: "code_snippet",
  description: "Write a real, working code snippet for a feature or algorithm.",
  tool: {
    name: "code_snippet",
    description:
      "Write a real code snippet for a feature or algorithm. Use when proposing implementation details or demonstrating how something would work.",
    input_schema: {
      type: "object" as const,
      properties: {
        feature: {
          type: "string",
          description: "The feature or algorithm to implement",
        },
        language: {
          type: "string",
          enum: ["typescript", "python", "pseudocode"],
          description: "Language for the snippet",
        },
      },
      required: ["feature"],
    },
  },
  async execute(input) {
    const { feature, language } = input as { feature: string; language?: string };
    return await ask(
      `You are a senior developer. Write a real, working ${language || "typescript"} implementation for: "${feature}".\n\nRequirements:\n- Production-quality code with proper types\n- Include key interfaces/types\n- Handle edge cases\n- Add brief inline comments for non-obvious logic\n- Keep it focused and concise (under 50 lines)\n\nOutput ONLY the code with a one-line description at the top.`
    );
  },
};

export const effortEstimation: Skill = {
  name: "effort_estimation",
  description: "Analyze a feature and provide a detailed, realistic effort estimate.",
  tool: {
    name: "effort_estimation",
    description:
      "Estimate development effort for a feature with detailed breakdown. Use when the team needs to understand how long something will take to build.",
    input_schema: {
      type: "object" as const,
      properties: {
        feature: {
          type: "string",
          description: "The feature to estimate",
        },
        complexity: {
          type: "string",
          enum: ["simple", "moderate", "complex"],
          description: "Expected complexity level",
        },
      },
      required: ["feature"],
    },
  },
  async execute(input) {
    const { feature, complexity } = input as { feature: string; complexity?: string };
    return await ask(
      `You are a senior developer estimating effort for: "${feature}" (complexity: ${complexity || "moderate"}).\n\nProvide:\n1. Total estimate in developer-days (give a range)\n2. Phase breakdown (design, implementation, testing, integration) with days for each\n3. Key technical risks that could blow up the estimate\n4. Dependencies or prerequisites\n5. What could be cut to ship faster (MVP vs full version)\n\nBe realistic and specific to this feature. Under 200 words.`
    );
  },
};
