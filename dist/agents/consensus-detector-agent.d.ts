/**
 * Consensus Detector Agent - Determines when arguments converged
 */
import { BaseDebateAgent } from "./base-agent.js";
import type { DebateState, ConsensusMetrics } from "../debate/types.js";
import type { Message } from "../llm/client.js";
export declare class ConsensusDetectorAgent extends BaseDebateAgent {
    private consensusHistory;
    constructor(config: import("../debate/types.js").AgentConfig);
    /**
     * Check if the debate has reached consensus
     */
    checkConsensus(state: DebateState): Promise<ConsensusMetrics>;
    /**
     * Get recommendation on whether to continue the debate
     */
    shouldContinue(state: DebateState): Promise<boolean>;
    protected buildConsensusPrompt(state: DebateState): Message[];
    protected parseConsensus(response: string, state: DebateState): ConsensusMetrics;
    /**
     * Check if there are novel arguments (not just repetitions)
     */
    private hasNovelArguments;
    /**
     * Simple similarity calculation between texts
     */
    private calculateSimilarity;
    protected getStance(): import("../debate/types.js").ArgumentStance;
    protected parseArgument(response: string, state: import("../debate/types.js").DebateState): import("../debate/types.js").Argument;
}
//# sourceMappingURL=consensus-detector-agent.d.ts.map