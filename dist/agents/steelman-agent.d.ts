/**
 * Steel-Man Agent - Creates strongest version of opposing view
 */
import { BaseDebateAgent } from "./base-agent.js";
export declare class SteelManAgent extends BaseDebateAgent {
    constructor(config: import("../debate/types.js").AgentConfig);
    protected getStance(): import("../debate/types.js").ArgumentStance;
    protected buildArgumentPrompt(state: import("../debate/types.js").DebateState, context?: string): import("../llm/client.js").Message[];
    protected extractConfidence(text: string): number;
}
//# sourceMappingURL=steelman-agent.d.ts.map