/**
 * Meta-Critic Agent - Evaluates debate quality
 */
import { BaseDebateAgent } from "./base-agent.js";
import type { DebateState, QualityMetrics } from "../debate/types.js";
import type { Message } from "../llm/client.js";
export declare class MetaCriticAgent extends BaseDebateAgent {
    constructor(config: import("../debate/types.js").AgentConfig);
    /**
     * Assess the quality of the debate
     */
    assessQuality(state: DebateState): Promise<QualityMetrics>;
    protected buildQualityAssessmentPrompt(state: DebateState): Message[];
    protected parseQualityAssessment(response: string, state: DebateState): QualityMetrics;
    protected getStance(): import("../debate/types.js").ArgumentStance;
    protected parseArgument(response: string, state: import("../debate/types.js").DebateState): import("../debate/types.js").Argument;
}
//# sourceMappingURL=meta-critic-agent.d.ts.map