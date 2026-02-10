/**
 * Consensus Detector - Standalone consensus detection module
 *
 * Analyzes debate state to determine if consensus has been reached
 */
import type { DebateState, ConsensusMetrics } from "./types.js";
export declare class ConsensusDetector {
    /**
     * Analyze debate state and calculate consensus metrics
     */
    static analyze(state: DebateState): ConsensusMetrics;
    /**
     * Check if consensus threshold is met
     */
    static hasConsensus(state: DebateState, threshold?: number): boolean;
    /**
     * Calculate overall consensus score
     */
    private static calculateConsensusScore;
    /**
     * Calculate convergence rate
     */
    private static calculateConvergence;
    /**
     * Calculate stability of consensus
     */
    private static calculateStability;
    /**
     * Calculate ratio of agreeing to disagreeing positions
     */
    private static calculateAgreementRatio;
    private static getProbabilityStability;
    private static getArgumentAgreement;
    private static getNoveltyScore;
    private static getEvidenceConsensus;
    private static getConvergenceTrend;
    private static getRecentProbabilityChanges;
    private static calculateSimilarity;
}
/**
 * Quick consensus check
 */
export declare function checkConsensus(state: DebateState, threshold?: number): boolean;
/**
 * Get detailed consensus metrics
 */
export declare function getConsensusMetrics(state: DebateState): ConsensusMetrics;
/**
 * Check if debate should continue
 */
export declare function shouldContinueDebate(state: DebateState, config: {
    consensusThreshold: number;
    minRounds: number;
}): boolean;
//# sourceMappingURL=consensus-detector.d.ts.map