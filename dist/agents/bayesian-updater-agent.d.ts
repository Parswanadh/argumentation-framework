/**
 * Bayesian Updater Agent - Tracks probability across debate rounds
 */
import { BaseDebateAgent } from "./base-agent.js";
import type { DebateState, ProbabilityDistribution } from "../debate/types.js";
import type { Message } from "../llm/client.js";
export declare class BayesianUpdaterAgent extends BaseDebateAgent {
    private probabilityHistory;
    constructor(config: import("../debate/types.js").AgentConfig);
    /**
     * Update probabilities based on new evidence and arguments
     */
    updateProbabilities(state: DebateState): Promise<ProbabilityDistribution>;
    protected buildUpdatePrompt(state: DebateState): Message[];
    protected parseProbabilityUpdate(response: string, state: DebateState): ProbabilityDistribution;
    /**
     * Get the probability history
     */
    getProbabilityHistory(): number[];
    /**
     * Get consensus score based on probability stabilization
     */
    getConvergenceScore(): number;
    private calculateVariance;
    protected getStance(): import("../debate/types.js").ArgumentStance;
    protected parseArgument(response: string, state: import("../debate/types.js").DebateState): import("../debate/types.js").Argument;
}
//# sourceMappingURL=bayesian-updater-agent.d.ts.map