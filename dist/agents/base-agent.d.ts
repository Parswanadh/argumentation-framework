/**
 * Base class for all debate agents
 *
 * Provides common functionality for specialized debate agents
 */
import type { DebateAgent, DebateRole, DebateState, Argument, AgentConfig } from "../debate/types.js";
import { ArgumentStance } from "../debate/types.js";
import { LLMClient, type Message } from "../llm/client.js";
export declare abstract class BaseDebateAgent implements DebateAgent {
    readonly role: DebateRole;
    readonly config: AgentConfig;
    protected llm: LLMClient;
    protected systemPrompt: string;
    constructor(role: DebateRole, config: AgentConfig);
    /**
     * Generate an argument based on current debate state
     */
    generateArgument(state: DebateState, context?: string): Promise<Argument>;
    /**
     * Respond to a specific argument
     */
    respondTo(argument: Argument, state: DebateState): Promise<Argument>;
    /**
     * Evaluate the quality of an argument
     */
    evaluateArgument(argument: Argument, state: DebateState): Promise<number>;
    /**
     * Get agent's current confidence in the proposition
     */
    getConfidence(state: DebateState): number;
    /**
     * Build the prompt for generating a new argument
     */
    protected buildArgumentPrompt(state: DebateState, context?: string): Message[];
    /**
     * Build the prompt for responding to an argument
     */
    protected buildResponsePrompt(argument: Argument, state: DebateState): Message[];
    /**
     * Build the prompt for evaluating an argument
     */
    protected buildEvaluationPrompt(argument: Argument, state: DebateState): Message[];
    /**
     * Parse LLM response into an Argument object
     */
    protected parseArgument(response: string, state: DebateState): Argument;
    /**
     * Get the stance this agent takes (to be overridden)
     */
    protected getStance(): ArgumentStance;
    /**
     * Call the LLM with messages
     */
    protected callLLM(messages: Message[]): Promise<string>;
    /**
     * Format debate state for prompting
     */
    protected formatDebateSummary(state: DebateState): string;
    /**
     * Format an argument for prompting
     */
    protected formatArgumentSummary(argument: Argument): string;
    /**
     * Extract premises from argument text
     */
    protected extractPremises(text: string): string[];
    /**
     * Extract conclusion from argument text
     */
    protected extractConclusion(text: string): string;
    /**
     * Extract confidence from argument text
     */
    protected extractConfidence(text: string): number;
    /**
     * Detect common logical fallacies in argument text
     */
    protected detectFallacies(text: string): string[];
    /**
     * Generate a unique argument ID
     */
    protected generateArgumentId(): string;
    /**
     * Generate a unique evidence ID
     */
    protected generateEvidenceId(): string;
}
//# sourceMappingURL=base-agent.d.ts.map