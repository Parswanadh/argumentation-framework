/**
 * Affirmative Agent - Defends the proposition with strongest arguments
 */

import { BaseDebateAgent } from "./base-agent.js";
import type { DebateState, ArgumentStance } from "../debate/types.js";

export class AffirmativeAgent extends BaseDebateAgent {
  constructor(config: import("../debate/types.js").AgentConfig) {
    super("affirmative" as any, config);
  }

  protected getStance(): import("../debate/types.js").ArgumentStance {
    return "supporting" as any;
  }

  protected buildArgumentPrompt(state: import("../debate/types.js").DebateState, context?: string): import("../llm/client.js").Message[] {
    const negativeArgs = state.arguments.filter(a => a.agentRole === "negative");

    let prompt = `DEFEND THE PROPOSITION: ${state.proposition}\n\n`;

    if (negativeArgs.length > 0) {
      prompt += `The Negative agent has raised these objections:\n`;
      for (const arg of negativeArgs.slice(-3)) {
        prompt += `\n- ${arg.conclusion || arg.content.substring(0, 100)}...\n`;
      }
      prompt += `\nRespond directly to these attacks.\n`;
    } else {
      prompt += `Provide your strongest argument in support.\n`;
    }

    prompt += `\nUse logical structure (premises → conclusion), cite evidence, and maintain epistemic humility.\n`;
    prompt += `Format your response with clear PREMISES and a CONCLUSION, and include your CONFIDENCE (0-1).`;

    return [{
      role: "user",
      content: prompt,
    }];
  }

  protected extractConfidence(text: string): number {
    // Affirmative agent should have high baseline confidence
    const baseConfidence = super.extractConfidence(text);
    return Math.max(0.3, baseConfidence); // Minimum 0.3 for affirmative
  }
}
