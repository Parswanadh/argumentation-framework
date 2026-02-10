/**
 * Base class for all debate agents
 *
 * Provides common functionality for specialized debate agents
 */

import type {
  DebateAgent,
  DebateRole,
  DebateState,
  Argument,
  AgentConfig,
} from "../debate/types.js";
import { ArgumentStance } from "../debate/types.js";
import { LLMClient, type Message, type LLMResponse } from "../llm/client.js";
import { getSystemPrompt, formatDebateMessage } from "../llm/prompts.js";

// ============================================================================
// BASE AGENT CLASS
// ============================================================================

export abstract class BaseDebateAgent implements DebateAgent {
  readonly role: DebateRole;
  readonly config: AgentConfig;
  protected llm: LLMClient;
  protected systemPrompt: string;

  constructor(role: DebateRole, config: AgentConfig) {
    this.role = role;
    this.config = config;
    this.llm = new LLMClient({
      provider: config.modelProvider,
      model: config.model,
      temperature: config.temperature ?? 0.7,
      maxTokens: config.maxTokens ?? 4096,
    });
    this.systemPrompt = config.systemPrompt ?? getSystemPrompt(role);
  }

  /**
   * Generate an argument based on current debate state
   */
  async generateArgument(state: DebateState, context?: string): Promise<Argument> {
    const prompt = this.buildArgumentPrompt(state, context);
    const response = await this.callLLM(prompt);
    return this.parseArgument(response, state);
  }

  /**
   * Respond to a specific argument
   */
  async respondTo(argument: Argument, state: DebateState): Promise<Argument> {
    const prompt = this.buildResponsePrompt(argument, state);
    const response = await this.callLLM(prompt);
    const responseArg = this.parseArgument(response, state);
    responseArg.referencedArgumentIds = [argument.id];
    return responseArg;
  }

  /**
   * Evaluate the quality of an argument
   */
  async evaluateArgument(argument: Argument, state: DebateState): Promise<number> {
    const prompt = this.buildEvaluationPrompt(argument, state);
    const response = await this.callLLM(prompt);

    // Extract score from response
    const scoreMatch = response.match(/score[:\s]+(\d+\.?\d*)/i);
    if (scoreMatch) {
      const score = parseFloat(scoreMatch[1]);
      return Math.min(1, Math.max(0, score));
    }
    return 0.5;
  }

  /**
   * Get agent's current confidence in the proposition
   */
  getConfidence(state: DebateState): number {
    const propositionProb = state.probabilities.get(state.proposition);
    return propositionProb?.probability ?? 0.5;
  }

  // ========================================================================
  // PROTECTED METHODS (to be overridden by subclasses)
  // ========================================================================

  /**
   * Build the prompt for generating a new argument
   */
  protected buildArgumentPrompt(state: DebateState, context?: string): Message[] {
    const debateSummary = this.formatDebateSummary(state);

    return [
      {
        role: "user",
        content: formatDebateMessage(
          this.role,
          `Generate your argument for this debate round.\n\n${debateSummary}${context ? `\n\nADDITIONAL CONTEXT:\n${context}` : ""}`,
        ),
      },
    ];
  }

  /**
   * Build the prompt for responding to an argument
   */
  protected buildResponsePrompt(argument: Argument, state: DebateState): Message[] {
    const debateSummary = this.formatDebateSummary(state);
    const argSummary = this.formatArgumentSummary(argument);

    return [
      {
        role: "user",
        content: formatDebateMessage(
          this.role,
          `Respond to this argument:\n\n${argSummary}\n\n${debateSummary}`,
        ),
      },
    ];
  }

  /**
   * Build the prompt for evaluating an argument
   */
  protected buildEvaluationPrompt(argument: Argument, state: DebateState): Message[] {
    const argSummary = this.formatArgumentSummary(argument);

    return [
      {
        role: "user",
        content: `Evaluate the quality of this argument on a scale of 0-1.

${argSummary}

Consider:
- Logical validity
- Evidence quality
- Relevance to proposition
- Fallacy presence
- Strength of reasoning

Provide your score as "Score: X.X" at the end of your response.`,
      },
    ];
  }

  /**
   * Parse LLM response into an Argument object
   */
  protected parseArgument(response: string, state: DebateState): Argument {
    const premises = this.extractPremises(response);
    const conclusion = this.extractConclusion(response);
    const confidence = this.extractConfidence(response);
    const stance = this.getStance();

    return {
      id: this.generateArgumentId(),
      agentRole: this.role,
      stance,
      content: response,
      confidence,
      round: state.round,
      timestamp: Date.now(),
      premises,
      conclusion,
      fallaciesDetected: this.detectFallacies(response),
    };
  }

  /**
   * Get the stance this agent takes (to be overridden)
   */
  protected getStance(): ArgumentStance {
    return ArgumentStance.NEUTRAL;
  }

  /**
   * Call the LLM with messages
   */
  protected async callLLM(messages: Message[]): Promise<string> {
    const response: LLMResponse = await this.llm.complete({
      messages,
      systemPrompt: this.systemPrompt,
    });
    return response.content;
  }

  /**
   * Format debate state for prompting
   */
  protected formatDebateSummary(state: DebateState): string {
    const sections: string[] = [];

    sections.push(`PROPOSITION: ${state.proposition}`);
    sections.push(`ROUND: ${state.round} of ${state.maxRounds}`);

    if (state.arguments.length > 0) {
      sections.push("\nPREVIOUS ARGUMENTS:");
      for (const arg of state.arguments.slice(-5)) {
        sections.push(`\n[${arg.agentRole}] ${arg.stance.toUpperCase()}`);
        sections.push(`${arg.content.substring(0, 200)}${arg.content.length > 200 ? "..." : ""}`);
      }
    }

    if (state.evidence.length > 0) {
      sections.push(`\nEVIDENCE ITEMS: ${state.evidence.length}`);
    }

    const prob = state.probabilities.get(state.proposition);
    if (prob) {
      sections.push(`\nCURRENT PROBABILITY: ${(prob.probability * 100).toFixed(1)}%`);
      sections.push(`CONFIDENCE INTERVAL: [${(prob.lowerBound * 100).toFixed(1)}%, ${(prob.upperBound * 100).toFixed(1)}%]`);
    }

    return sections.join("\n");
  }

  /**
   * Format an argument for prompting
   */
  protected formatArgumentSummary(argument: Argument): string {
    return `
[${argument.agentRole.toUpperCase()}] - ${argument.stance.toUpperCase()}
Confidence: ${(argument.confidence * 100).toFixed(1)}%

${argument.content}
`;
  }

  /**
   * Extract premises from argument text
   */
  protected extractPremises(text: string): string[] {
    const premises: string[] = [];
    const lines = text.split("\n");

    for (const line of lines) {
      const lower = line.toLowerCase().trim();
      if (lower.startsWith("premise") || lower.startsWith("- premise") || lower.startsWith("* premise")) {
        const premise = line.replace(/^premises?:?\s*/i, "").replace(/^[-*]\s*/i, "").trim();
        if (premise) {
          premises.push(premise);
        }
      }
    }

    // If no explicit premises, try to extract from bullet points or numbered list
    if (premises.length === 0) {
      for (const line of lines) {
        const trimmed = line.trim();
        if (/^[\d\-\*]+\./.test(trimmed) || /^[\-\*]\s/.test(trimmed)) {
          const premise = trimmed.replace(/^[\d\-\*]+\.?\s*/, "").trim();
          if (premise && premise.length > 10) {
            premises.push(premise);
          }
        }
      }
    }

    return premises.length > 0 ? premises : [text.substring(0, 200)];
  }

  /**
   * Extract conclusion from argument text
   */
  protected extractConclusion(text: string): string {
    const lines = text.split("\n");

    for (const line of lines) {
      if (line.toLowerCase().startsWith("conclusion") || line.toLowerCase().startsWith("therefore")) {
        return line.replace(/^(conclusion|therefore):?\s*/i, "").trim();
      }
    }

    // Last sentence might be the conclusion
    const sentences = text.split(/[.!?]+/);
    if (sentences.length > 1) {
      const lastSentence = sentences[sentences.length - 2]?.trim();
      if (lastSentence && lastSentence.length > 10) {
        return lastSentence;
      }
    }

    return text.substring(0, 100);
  }

  /**
   * Extract confidence from argument text
   */
  protected extractConfidence(text: string): number {
    // Look for explicit confidence statements
    const patterns = [
      /confidence[:\s]+(\d+\.?\d*)/i,
      /probability[:\s]+(\d+\.?\d*)/i,
      /(\d+\.?\d*)\s*%\s*confident/i,
      /certain[:\s]+(\d+\.?\d*)/i,
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) {
        let value = parseFloat(match[1]);
        // If percentage, convert to 0-1
        if (value > 1) {
          value = value / 100;
        }
        return Math.min(1, Math.max(0, value));
      }
    }

    // Analyze language for implicit confidence
    const highConfidenceWords = ["certainly", "definitely", "clearly", "undoubtedly", "prove"];
    const lowConfidenceWords = ["possibly", "perhaps", "might", "could", "uncertain", "suggest"];

    let score = 0.5;
    const lower = text.toLowerCase();

    for (const word of highConfidenceWords) {
      if (lower.includes(word)) {
        score += 0.1;
      }
    }
    for (const word of lowConfidenceWords) {
      if (lower.includes(word)) {
        score -= 0.1;
      }
    }

    return Math.min(1, Math.max(0, score));
  }

  /**
   * Detect common logical fallacies in argument text
   */
  protected detectFallacies(text: string): string[] {
    const fallacies: string[] = [];
    const lower = text.toLowerCase();

    // Simple pattern matching for common fallacies
    const fallacyPatterns: Record<string, RegExp[]> = {
      "Ad Hominem": [/you.*are/, /your.*character/, /personally/i],
      "Straw Man": [/misrepresent.*position/, /straw man/i, /distort.*argument/i],
      "Appeal to Authority": [/expert.*say/i, /authority/i, /famous.*believe/i],
      "Appeal to Emotion": [/feel.*sad/i, /emotional/i, /outrage/i],
      "False Dichotomy": [/either.*or/i, /only.*two.*options/i, /black.*white/i],
      "Circular Reasoning": [/because.*it.*is/i, /therefore.*because/i],
      "Slippery Slope": [/lead.*to/i, /eventually.*result/i, /snowball/i],
      "Red Herring": [/but.*about/i, /what.*about/i, /distraction/i],
    };

    for (const [fallacy, patterns] of Object.entries(fallacyPatterns)) {
      for (const pattern of patterns) {
        if (pattern.test(lower)) {
          fallacies.push(fallacy);
          break;
        }
      }
    }

    return fallacies;
  }

  /**
   * Generate a unique argument ID
   */
  protected generateArgumentId(): string {
    return `arg_${this.role}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  }

  /**
   * Generate a unique evidence ID
   */
  protected generateEvidenceId(): string {
    return `evi_${this.role}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  }
}
