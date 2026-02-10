/**
 * Bayesian Updater - Standalone probability tracking module
 *
 * This can be used independently of the agent for manual probability updates
 */
import type { ProbabilityDistribution, Evidence, Argument } from "./types.js";
export declare class BayesianUpdater {
    private probabilityHistory;
    constructor();
    /**
     * Update probability based on new evidence using Bayes' theorem
     * P(H|E) = P(E|H) × P(H) / P(E)
     */
    updateFromEvidence(proposition: string, currentProb: ProbabilityDistribution, evidence: Evidence): ProbabilityDistribution;
    /**
     * Update probability based on argument strength
     */
    updateFromArgument(proposition: string, currentProb: ProbabilityDistribution, argument: Argument): ProbabilityDistribution;
    /**
     * Calculate likelihood of evidence given hypothesis state
     */
    private calculateLikelihood;
    /**
     * Get quality factor for different evidence quality levels
     */
    private getQualityFactor;
    /**
     * Get probability history for a proposition
     */
    getHistory(proposition: string): number[];
    /**
     * Calculate convergence score based on probability stability
     */
    getConvergenceScore(proposition: string): number;
    /**
     * Get current consensus score across all tracked propositions
     */
    getOverallConsensus(): number;
    /**
     * Reset tracking for a proposition
     */
    reset(proposition: string): void;
    /**
     * Reset all tracking
     */
    resetAll(): void;
}
/**
 * Calculate Bayesian update manually
 */
export declare function bayesianUpdate(prior: number, likelihood: number, falseLikelihood: number): number;
/**
 * Calculate log-odds (useful for combining multiple pieces of evidence)
 */
export declare function toLogOdds(probability: number): number;
/**
 * Convert log-odds back to probability
 */
export declare function fromLogOdds(logOdds: number): number;
/**
 * Combine multiple probabilities using log-odds
 */
export declare function combineProbabilities(probabilities: number[]): number;
//# sourceMappingURL=bayesian-updater.d.ts.map