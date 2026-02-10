/**
 * Debate Orchestrator - Manages the debate flow
 *
 * Coordinates all agents and manages the progression of debate rounds
 */
import type { DebateState, DebateResult, OrchestratorConfig, RoundResult, DebateEvent } from "./types.js";
export declare class DebateOrchestrator {
    private config;
    private agents;
    private eventCallbacks;
    private currentDebate;
    constructor(config?: OrchestratorConfig);
    /**
     * Start a new debate with a given topic or proposition
     */
    startDebate(topic: string): Promise<DebateResult>;
    /**
     * Run a single debate round
     */
    runRound(roundOverride?: number): Promise<RoundResult>;
    /**
     * Check if debate should continue
     */
    shouldContinue(): Promise<boolean>;
    /**
     * Check for consensus without running a full round
     */
    checkConsensus(): Promise<boolean>;
    /**
     * Get current debate state
     */
    getDebateState(): DebateState | null;
    /**
     * Register an event callback
     */
    onEvent(callback: (event: DebateEvent) => void): void;
    /**
     * Stop the current debate
     */
    stopDebate(): void;
    private finalizeDebate;
    private initializeAgents;
    private normalizeConfig;
    private extractDomain;
    private generateDebateId;
    private emitEvent;
}
/**
 * Create a new debate orchestrator
 */
export declare function createOrchestrator(config?: OrchestratorConfig): DebateOrchestrator;
/**
 * Quick function to start a debate
 */
export declare function orchestrateDebate(topic: string, config?: OrchestratorConfig): Promise<DebateResult>;
//# sourceMappingURL=orchestrator.d.ts.map