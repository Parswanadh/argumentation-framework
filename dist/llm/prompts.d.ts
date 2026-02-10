/**
 * System prompts for each debate agent role
 *
 * These prompts define the personality, goals, and behaviors of each agent
 * in the Argumentation Framework.
 */
import { DebateRole } from "../debate/types.js";
export declare const SYSTEM_PROMPTS: Record<string, string>;
export declare const DEBATE_TEMPLATES: {
    /**
     * Template for initiating a debate round
     */
    ROUND_START: (proposition: string, round: number, currentState: string) => string;
    /**
     * Template for summarizing debate state
     */
    DEBATE_SUMMARY: (state: {
        proposition: string;
        round: number;
        argumentCount: number;
        probability: number;
        consensusScore?: number;
    }) => string;
    /**
     * Template for requesting specific agent responses
     */
    AGENT_REQUEST: (role: string, task: string, context: string, targetArgument?: string) => string;
    /**
     * Template for evidence gathering
     */
    EVIDENCE_REQUEST: (proposition: string, argumentsSummary: string) => string;
    /**
     * Template for consensus checking
     */
    CONSENSUS_CHECK: (state: {
        probabilityHistory: number[];
        argumentSummaries: string[];
        recentArguments: string[];
    }) => string;
    /**
     * Template for synthesis generation
     */
    SYNTHESIS_REQUEST: (proposition: string, affirmativeArguments: string[], negativeArguments: string[], evidence: string[], finalProbability: number) => string;
    /**
     * Template for quality assessment
     */
    QUALITY_ASSESSMENT: (debateTranscript: string, fallacyCount: number, evidenceQuality: string) => string;
};
/**
 * Get the system prompt for a specific role
 */
export declare function getSystemPrompt(role: DebateRole): string;
/**
 * Get all system prompts
 */
export declare function getAllSystemPrompts(): Record<string, string>;
/**
 * Format a debate message with context
 */
export declare function formatDebateMessage(role: DebateRole, content: string, debateState?: string): string;
/**
 * Create a structured argument response
 */
export interface StructuredArgument {
    premises: string[];
    conclusion: string;
    confidence: number;
    evidence: string[];
    counterarguments: string[];
}
export declare function parseStructuredArgument(text: string): StructuredArgument | null;
//# sourceMappingURL=prompts.d.ts.map