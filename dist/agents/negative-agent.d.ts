/**
 * Negative Agent - Attacks the proposition with strongest counterarguments
 */
import { BaseDebateAgent } from "./base-agent.js";
export declare class NegativeAgent extends BaseDebateAgent {
    constructor(config: import("../debate/types.js").AgentConfig);
    protected getStance(): import("../debate/types.js").ArgumentStance;
    protected buildArgumentPrompt(state: import("../debate/types.js").DebateState, context?: string): import("../llm/client.js").Message[];
    protected extractConfidence(text: string): number;
    protected detectFallacies(text: string): string[];
}
//# sourceMappingURL=negative-agent.d.ts.map