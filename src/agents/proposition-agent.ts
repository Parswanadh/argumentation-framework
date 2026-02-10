/**
 * Proposition Agent - Generates initial claims to be debated
 */

import { BaseDebateAgent } from "./base-agent.js";
import type { DebateState, Argument, ArgumentStance } from "../debate/types.js";
import type { Message } from "../llm/client.js";

export class PropositionAgent extends BaseDebateAgent {
  constructor(config: import("../debate/types.js").AgentConfig) {
    super("proposition" as any, config);
  }

  protected getStance(): ArgumentStance {
    return "neutral" as any;
  }

  /**
   * Generate the initial proposition
   */
  async generateProposition(topic: string): Promise<{
    proposition: string;
    context: string;
    initialProbability: number;
    dimensions: string[];
  }> {
    const prompt: Message[] = [
      {
        role: "user",
        content: `Generate a clear, debatable proposition based on this topic:

TOPIC: ${topic}

Your proposition should be:
- Specific and falsifiable
- Meaningful and significant
- Capable of being rigorously examined
- Neither obviously true nor obviously false

Provide your response in this format:

PROPOSITION: [Your proposition statement]

CONTEXT: [Why this proposition matters and what's at stake]

INITIAL_PROBABILITY: [0-1 estimate of likelihood]

DIMENSIONS:
- [Dimension 1 to be debated]
- [Dimension 2]
- [Dimension 3]`,
      },
    ];

    const response = await this.callLLM(prompt);
    return this.parseProposition(response);
  }

  protected parseProposition(response: string): {
    proposition: string;
    context: string;
    initialProbability: number;
    dimensions: string[];
  } {
    const propositionMatch = response.match(/PROPOSITION:\s*(.+?)(?=\n\s*CONTEXT:|$)/is);
    const contextMatch = response.match(/CONTEXT:\s*(.+?)(?=\n\s*INITIAL_PROBABILITY:|$)/is);
    const probabilityMatch = response.match(/INITIAL_PROBABILITY:\s*(\d+\.?\d*)/i);
    const dimensionsMatch = response.match(/DIMENSIONS:\s*\n((?:[-\*]\s*.+\n?)+)/i);

    const proposition = propositionMatch?.[1]?.trim() || response.substring(0, 200);
    const context = contextMatch?.[1]?.trim() || "";
    const initialProbability = probabilityMatch?.[1]
      ? Math.min(1, Math.max(0, parseFloat(probabilityMatch[1])))
      : 0.5;

    const dimensions: string[] = [];
    if (dimensionsMatch?.[1]) {
      const dimensionLines = dimensionsMatch[1].split("\n");
      for (const line of dimensionLines) {
        const dim = line.replace(/^[-\*]\s*/, "").trim();
        if (dim) {
          dimensions.push(dim);
        }
      }
    }

    return {
      proposition,
      context,
      initialProbability,
      dimensions: dimensions.length > 0 ? dimensions : ["Truth", "Relevance", "Significance"],
    };
  }

  protected buildArgumentPrompt(state: DebateState, context?: string): Message[] {
    // Proposition agent doesn't generate arguments in the usual sense
    return [
      {
        role: "user",
        content: `The debate has begun on: ${state.proposition}

You may refine or clarify the proposition if needed. Otherwise, confirm the proposition is ready for debate.`,
      },
    ];
  }
}
