/**
 * Devil's Advocate - Challenges Affirmative from within
 */

import { BaseDebateAgent } from "./base-agent.js";
import type { DebateState, ArgumentStance } from "../debate/types.js";

export class DevilsAdvocateAgent extends BaseDebateAgent {
  constructor(config: import("../debate/types.js").AgentConfig) {
    super("devils_advocate" as any, config);
  }

  protected getStance(): import("../debate/types.js").ArgumentStance {
    return "qualified" as any;
  }

  protected buildArgumentPrompt(state: import("../debate/types.js").DebateState, context?: string): import("../llm/client.js").Message[] {
    const affirmativeArgs = state.arguments.filter(a => a.agentRole === "affirmative");

    let prompt = `As Devil's Advocate, stress-test the Affirmative's arguments for: ${state.proposition}\n\n`;

    if (affirmativeArgs.length > 0) {
      prompt += `Affirmative's latest argument:\n`;
      const latestAffirmative = affirmativeArgs[affirmativeArgs.length - 1];
      prompt += `${latestAffirmative.content}\n\n`;
    }

    prompt += `Your role is NOT to destroy the argument, but to:\n`;
    prompt += `- Question internal assumptions\n`;
    prompt += `- Find edge cases\n`;
    prompt += `- Test logical boundaries\n`;
    prompt += `- Help strengthen the argument by finding weaknesses\n\n`;
    prompt += `Be honest - if the argument holds, acknowledge it. If not, show where it fails.\n\n`;
    prompt += `Format with your analysis and CONFIDENCE (0-1).`;

    return [{
      role: "user",
      content: prompt,
    }];
  }

  protected extractConfidence(text: string): number {
    // Devil's advocate has moderate confidence - testing, not asserting
    const baseConfidence = super.extractConfidence(text);
    return Math.max(0.2, Math.min(0.8, baseConfidence));
  }
}
