/**
 * Proposition Agent - Generates initial claims to be debated
 */
import { BaseDebateAgent } from "./base-agent.js";
import type { DebateState, ArgumentStance } from "../debate/types.js";
import type { Message } from "../llm/client.js";
export declare class PropositionAgent extends BaseDebateAgent {
    constructor(config: import("../debate/types.js").AgentConfig);
    protected getStance(): ArgumentStance;
    /**
     * Generate the initial proposition
     */
    generateProposition(topic: string): Promise<{
        proposition: string;
        context: string;
        initialProbability: number;
        dimensions: string[];
    }>;
    protected parseProposition(response: string): {
        proposition: string;
        context: string;
        initialProbability: number;
        dimensions: string[];
    };
    protected buildArgumentPrompt(state: DebateState, context?: string): Message[];
}
//# sourceMappingURL=proposition-agent.d.ts.map