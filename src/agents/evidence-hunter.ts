/**
 * Evidence Hunter - Searches for supporting/refuting data
 */

import { BaseDebateAgent } from "./base-agent.js";
import type { DebateState, Evidence } from "../debate/types.js";
import { EvidenceType, EvidenceQuality } from "../debate/types.js";
import type { Message } from "../llm/client.js";

export class EvidenceHunterAgent extends BaseDebateAgent {
  constructor(config: import("../debate/types.js").AgentConfig) {
    super("evidence_hunter" as any, config);
  }

  /**
   * Hunt for evidence based on current debate state
   */
  async huntEvidence(state: DebateState): Promise<Evidence[]> {
    const prompt = this.buildEvidencePrompt(state);
    const response = await this.callLLM(prompt);
    return this.parseEvidence(response, state);
  }

  protected buildEvidencePrompt(state: DebateState): Message[] {
    let prompt = `Find and evaluate evidence for the debate on: ${state.proposition}\n\n`;

    if (state.arguments.length > 0) {
      prompt += `ARGUMENTS IN DEBATE:\n`;
      for (const arg of state.arguments.slice(-5)) {
        prompt += `\n[${arg.agentRole}] ${arg.stance}\n`;
        prompt += `${arg.content.substring(0, 150)}...\n`;
      }
    }

    prompt += `\nFor each piece of evidence, provide:\n`;
    prompt += `1. EVIDENCE: The factual content\n`;
    prompt += `2. SOURCE: Where it comes from\n`;
    prompt += `3. RELIABILITY: 0-1 assessment of source reliability\n`;
    prompt += `4. RELEVANCE: 0-1 assessment of relevance to the debate\n`;
    prompt += `5. QUALITY: (high/medium/low/speculative)\n`;
    prompt += `6. SUPPORTS: Which arguments it supports (affirmative or negative)\n`;
    prompt += `7. TYPE: (factual/statistical/expert_testimony/historical/analogical/theoretical)\n\n`;

    prompt += `Be neutral - find evidence for BOTH sides. Truth matters more than winning.`;

    return [{
      role: "user",
      content: prompt,
    }];
  }

  protected parseEvidence(response: string, state: DebateState): Evidence[] {
    const evidenceItems: Evidence[] = [];
    const blocks = response.split(/EVIDENCE:\s*/i).filter(b => b.trim().length > 20);

    for (const block of blocks) {
      const content = block.match(/^([^\n]+)/)?.[1] || block.substring(0, 200);
      const source = block.match(/SOURCE:\s*([^\n]+)/i)?.[1] || "Unknown";
      const reliability = parseFloat(block.match(/RELIABILITY:\s*(\d+\.?\d*)/i)?.[1] || "0.5");
      const relevance = parseFloat(block.match(/RELEVANCE:\s*(\d+\.?\d*)/i)?.[1] || "0.5");
      const qualityStr = block.match(/QUALITY:\s*(\w+)/i)?.[1] || "medium";
      const supportsStr = block.match(/SUPPORTS:\s*([^\n]+)/i)?.[1] || "";
      const typeStr = block.match(/TYPE:\s*(\w+)/i)?.[1] || "factual";

      evidenceItems.push({
        id: this.generateEvidenceId(),
        type: this.parseEvidenceType(typeStr),
        quality: this.parseEvidenceQuality(qualityStr),
        content: content.trim(),
        source: source.trim(),
        sourceReliability: Math.min(1, Math.max(0, reliability)),
        relevanceScore: Math.min(1, Math.max(0, relevance)),
        supportingArguments: [],
        refutingArguments: [],
        timestamp: Date.now(),
      });
    }

    // Link evidence to arguments based on stance mentioned
    for (let i = 0; i < evidenceItems.length; i++) {
      const evi = evidenceItems[i];
      const supportsStr = blocks[i].match(/SUPPORTS:\s*([^\n]+)/i)?.[1] || "";
      const stance = supportsStr.toLowerCase();
      if (stance.includes("affirmative") || stance.includes("support") || stance.includes("proposition")) {
        evi.supportingArguments = state.arguments
          .filter(a => a.agentRole === "affirmative")
          .map(a => a.id);
        evi.refutingArguments = state.arguments
          .filter(a => a.agentRole === "negative")
          .map(a => a.id);
      } else if (stance.includes("negative") || stance.includes("oppose") || stance.includes("against")) {
        evi.supportingArguments = state.arguments
          .filter(a => a.agentRole === "negative")
          .map(a => a.id);
        evi.refutingArguments = state.arguments
          .filter(a => a.agentRole === "affirmative")
          .map(a => a.id);
      }
    }

    return evidenceItems.length > 0 ? evidenceItems : [this.createDefaultEvidence(state)];
  }

  protected parseEvidenceType(typeStr: string): EvidenceType {
    const normalized = typeStr.toLowerCase().replace(/\s+/g, "_");
    switch (normalized) {
      case "factual": return EvidenceType.FACTUAL;
      case "statistical": return EvidenceType.STATISTICAL;
      case "expert_testimony": return EvidenceType.EXPERT_TESTIMONY;
      case "historical": return EvidenceType.HISTORICAL;
      case "analogical": return EvidenceType.ANALOGICAL;
      case "theoretical": return EvidenceType.THEORETICAL;
      default: return EvidenceType.FACTUAL;
    }
  }

  protected parseEvidenceQuality(qualityStr: string): EvidenceQuality {
    const normalized = qualityStr.toLowerCase();
    if (normalized.includes("high")) return EvidenceQuality.HIGH;
    if (normalized.includes("low")) return EvidenceQuality.LOW;
    if (normalized.includes("speculative")) return EvidenceQuality.SPECULATIVE;
    return EvidenceQuality.MEDIUM;
  }

  protected createDefaultEvidence(state: DebateState): Evidence {
    return {
      id: this.generateEvidenceId(),
      type: EvidenceType.FACTUAL,
      quality: EvidenceQuality.MEDIUM,
      content: "Standard evidence review - no specific evidence provided",
      source: "Debate analysis",
      sourceReliability: 0.5,
      relevanceScore: 0.5,
      supportingArguments: [],
      refutingArguments: [],
      timestamp: Date.now(),
    };
  }

  protected getStance(): import("../debate/types.js").ArgumentStance {
    return "neutral" as any;
  }

  protected parseArgument(response: string, state: DebateState): import("../debate/types.js").Argument {
    // Evidence hunter doesn't generate traditional arguments
    throw new Error("EvidenceHunter should use huntEvidence() instead of generateArgument()");
  }
}
