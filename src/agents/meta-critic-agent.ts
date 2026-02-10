/**
 * Meta-Critic Agent - Evaluates debate quality
 */

import { BaseDebateAgent } from "./base-agent.js";
import type { DebateState, QualityMetrics } from "../debate/types.js";
import type { Message } from "../llm/client.js";

export class MetaCriticAgent extends BaseDebateAgent {
  constructor(config: import("../debate/types.js").AgentConfig) {
    super("meta_critic" as any, config);
  }

  /**
   * Assess the quality of the debate
   */
  async assessQuality(state: DebateState): Promise<QualityMetrics> {
    const prompt = this.buildQualityAssessmentPrompt(state);
    const response = await this.callLLM(prompt);
    return this.parseQualityAssessment(response, state);
  }

  protected buildQualityAssessmentPrompt(state: DebateState): Message[] {
    let prompt = `Assess the quality of this debate.\n\n`;
    prompt += `PROPOSITION: ${state.proposition}\n`;
    prompt += `ROUNDS: ${state.round}\n`;
    prompt += `ARGUMENTS: ${state.arguments.length}\n`;
    prompt += `EVIDENCE: ${state.evidence.length}\n\n`;

    // Build a condensed transcript
    prompt += `=== DEBATE TRANSCRIPT ===\n`;
    for (const arg of state.arguments) {
      prompt += `\n[Round ${arg.round}] ${arg.agentRole} (${arg.stance})\n`;
      prompt += `${arg.content.substring(0, 200)}...\n`;
      if (arg.fallaciesDetected && arg.fallaciesDetected.length > 0) {
        prompt += `Fallacies: ${arg.fallaciesDetected.join(", ")}\n`;
      }
    }

    // Count fallacies across all arguments
    const allFallacies = state.arguments.flatMap(a => a.fallaciesDetected || []);
    prompt += `\n=== FALLACY ANALYSIS ===\n`;
    prompt += `Total fallacies detected: ${allFallacies.length}\n`;
    const fallacyCounts: Record<string, number> = {};
    for (const f of allFallacies) {
      fallacyCounts[f] = (fallacyCounts[f] || 0) + 1;
    }
    for (const [fallacy, count] of Object.entries(fallacyCounts)) {
      prompt += `- ${fallacy}: ${count}\n`;
    }

    prompt += `\n=== QUALITY ASSESSMENT ===\n`;
    prompt += `Assess:\n`;
    prompt += `1. OVERALL: Overall quality (0-1)\n`;
    prompt += `2. ARGUMENT_QUALITY: Strength and validity of arguments (0-1)\n`;
    prompt += `3. EVIDENCE_QUALITY: Quality and relevance of evidence (0-1)\n`;
    prompt += `4. REASONING_DEPTH: Depth of reasoning demonstrated (0-1)\n`;
    prompt += `5. BIAS_SCORE: Bias present (0-1, lower is better)\n`;
    prompt += `6. ANALYSIS: Brief quality assessment\n\n`;
    prompt += `Format:\n`;
    prompt += `OVERALL: 0.XX\n`;
    prompt += `ARGUMENT_QUALITY: 0.XX\n`;
    prompt += `EVIDENCE_QUALITY: 0.XX\n`;
    prompt += `REASONING_DEPTH: 0.XX\n`;
    prompt += `BIAS_SCORE: 0.XX\n`;
    prompt += `ANALYSIS: [your assessment]`;

    return [{
      role: "user",
      content: prompt,
    }];
  }

  protected parseQualityAssessment(response: string, state: DebateState): QualityMetrics {
    const overall = parseFloat(response.match(/OVERALL:\s*(\d+\.?\d*)/i)?.[1] || "0.5");
    const argumentQuality = parseFloat(response.match(/ARGUMENT_QUALITY:\s*(\d+\.?\d*)/i)?.[1] || "0.5");
    const evidenceQuality = parseFloat(response.match(/EVIDENCE_QUALITY:\s*(\d+\.?\d*)/i)?.[1] || "0.5");
    const reasoningDepth = parseFloat(response.match(/REASONING_DEPTH:\s*(\d+\.?\d*)/i)?.[1] || "0.5");
    const biasScore = parseFloat(response.match(/BIAS_SCORE:\s*(\d+\.?\d*)/i)?.[1] || "0.5");

    const allFallacies = state.arguments.flatMap(a => a.fallaciesDetected || []);

    return {
      overall: Math.min(1, Math.max(0, overall)),
      argumentQuality: Math.min(1, Math.max(0, argumentQuality)),
      evidenceQuality: Math.min(1, Math.max(0, evidenceQuality)),
      reasoningDepth: Math.min(1, Math.max(0, reasoningDepth)),
      biasScore: Math.min(1, Math.max(0, biasScore)),
      fallacyCount: allFallacies.length,
      lastCalculated: Date.now(),
    };
  }

  protected getStance(): import("../debate/types.js").ArgumentStance {
    return "neutral" as any;
  }

  protected parseArgument(response: string, state: import("../debate/types.js").DebateState): import("../debate/types.js").Argument {
    throw new Error("MetaCritic should use assessQuality() instead of generateArgument()");
  }
}
