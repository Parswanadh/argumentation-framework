/**
 * Negative Agent - Attacks the proposition with strongest counterarguments
 */

import { BaseDebateAgent } from "./base-agent.js";
import type { DebateState, ArgumentStance } from "../debate/types.js";

export class NegativeAgent extends BaseDebateAgent {
  constructor(config: import("../debate/types.js").AgentConfig) {
    super("negative" as any, config);
  }

  protected getStance(): import("../debate/types.js").ArgumentStance {
    return "opposing" as any;
  }

  protected buildArgumentPrompt(state: import("../debate/types.js").DebateState, context?: string): import("../llm/client.js").Message[] {
    const affirmativeArgs = state.arguments.filter(a => a.agentRole === "affirmative");

    let prompt = `ATTACK THE PROPOSITION: ${state.proposition}\n\n`;

    if (affirmativeArgs.length > 0) {
      prompt += `The Affirmative agent has argued:\n`;
      for (const arg of affirmativeArgs.slice(-3)) {
        prompt += `\n- ${arg.conclusion || arg.content.substring(0, 100)}...\n`;
      }
      prompt += `\nFind and expose weaknesses in these arguments.\n`;
    } else {
      prompt += `Provide your strongest counterargument.\n`;
    }

    prompt += `\nFocus on:\n`;
    prompt += `- Weak premises\n`;
    prompt += `- Logical fallacies\n`;
    prompt += `- Lack of evidence\n`;
    prompt += `- Alternative explanations\n\n`;
    prompt += `Format with clear PREMISES and CONCLUSION, and include your CONFIDENCE (0-1) in your critique.`;

    return [{
      role: "user",
      content: prompt,
    }];
  }

  protected extractConfidence(text: string): number {
    // Negative agent expresses confidence in the NEGATION of the proposition
    const baseConfidence = super.extractConfidence(text);
    return Math.max(0.3, baseConfidence); // Minimum 0.3 confidence in critique
  }

  protected detectFallacies(text: string): string[] {
    // Negative agent is extra sensitive to fallacies
    return super.detectFallacies(text);
  }
}
