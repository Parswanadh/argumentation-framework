/**
 * Affirmative Agent - Defends the proposition with strongest arguments
 */
import { BaseDebateAgent } from "./base-agent.js";
export declare class AffirmativeAgent extends BaseDebateAgent {
    constructor(config: import("../debate/types.js").AgentConfig);
    protected getStance(): import("../debate/types.js").ArgumentStance;
    protected buildArgumentPrompt(state: import("../debate/types.js").DebateState, context?: string): import("../llm/client.js").Message[];
    protected extractConfidence(text: string): number;
}
//# sourceMappingURL=affirmative-agent.d.ts.map