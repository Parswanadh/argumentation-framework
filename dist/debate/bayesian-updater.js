"use strict";
/**
 * Bayesian Updater - Standalone probability tracking module
 *
 * This can be used independently of the agent for manual probability updates
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.BayesianUpdater = void 0;
exports.bayesianUpdate = bayesianUpdate;
exports.toLogOdds = toLogOdds;
exports.fromLogOdds = fromLogOdds;
exports.combineProbabilities = combineProbabilities;
// ============================================================================
// BAYESIAN UPDATER CLASS
// ============================================================================
class BayesianUpdater {
    probabilityHistory;
    constructor() {
        this.probabilityHistory = new Map();
    }
    /**
     * Update probability based on new evidence using Bayes' theorem
     * P(H|E) = P(E|H) × P(H) / P(E)
     */
    updateFromEvidence(proposition, currentProb, evidence) {
        // Likelihood of evidence given hypothesis is true
        const pEGivenH = this.calculateLikelihood(evidence, true);
        // Likelihood of evidence given hypothesis is false
        const pEGivenNotH = this.calculateLikelihood(evidence, false);
        // Prior probability
        const prior = currentProb.probability;
        // Apply Bayes' theorem
        const numerator = pEGivenH * prior;
        const denominator = pEGivenH * prior + pEGivenNotH * (1 - prior);
        const posterior = denominator > 0 ? numerator / denominator : prior;
        // Adjust confidence interval based on evidence quality
        const qualityFactor = this.getQualityFactor(evidence.quality);
        const intervalWidth = (currentProb.upperBound - currentProb.lowerBound) * (1 - qualityFactor * 0.3);
        const newProb = {
            probability: posterior,
            confidence: Math.min(1, currentProb.confidence + qualityFactor * 0.1),
            upperBound: Math.min(1, posterior + intervalWidth / 2),
            lowerBound: Math.max(0, posterior - intervalWidth / 2),
            lastUpdated: Date.now(),
            updateReason: `Updated from evidence: ${evidence.content.substring(0, 50)}...`,
        };
        // Track history
        if (!this.probabilityHistory.has(proposition)) {
            this.probabilityHistory.set(proposition, []);
        }
        this.probabilityHistory.get(proposition).push(posterior);
        return newProb;
    }
    /**
     * Update probability based on argument strength
     */
    updateFromArgument(proposition, currentProb, argument) {
        // Determine if argument supports or opposes
        const isSupporting = argument.stance === "supporting";
        const argumentStrength = argument.confidence;
        // Calculate adjustment based on stance and strength
        const adjustment = isSupporting
            ? argumentStrength * 0.1 // Supporting arguments increase probability
            : -argumentStrength * 0.1; // Opposing arguments decrease probability
        let newProbability = currentProb.probability + adjustment;
        // Apply sigmoid to keep in [0, 1] range
        newProbability = 1 / (1 + Math.exp(-((newProbability - 0.5) * 4)));
        // Adjust confidence based on fallacies detected
        const fallacyPenalty = (argument.fallaciesDetected?.length ?? 0) * 0.05;
        const newConfidence = Math.max(0.1, currentProb.confidence - fallacyPenalty);
        // Widen confidence interval if fallacies detected
        const intervalMultiplier = 1 + (argument.fallaciesDetected?.length ?? 0) * 0.2;
        const intervalWidth = (currentProb.upperBound - currentProb.lowerBound) * intervalMultiplier;
        const newProb = {
            probability: newProbability,
            confidence: Math.min(1, newConfidence),
            upperBound: Math.min(1, newProbability + intervalWidth / 2),
            lowerBound: Math.max(0, newProbability - intervalWidth / 2),
            lastUpdated: Date.now(),
            updateReason: `Updated from ${argument.agentRole} argument: ${argument.conclusion?.substring(0, 50) ?? argument.content.substring(0, 50)}...`,
        };
        // Track history
        if (!this.probabilityHistory.has(proposition)) {
            this.probabilityHistory.set(proposition, []);
        }
        this.probabilityHistory.get(proposition).push(newProbability);
        return newProb;
    }
    /**
     * Calculate likelihood of evidence given hypothesis state
     */
    calculateLikelihood(evidence, hypothesisTrue) {
        // Base likelihood on evidence relevance and source reliability
        const baseLikelihood = evidence.relevanceScore * evidence.sourceReliability;
        // Adjust based on whether evidence supports or opposes hypothesis
        const supportsHypothesis = evidence.supportingArguments.length > evidence.refutingArguments.length;
        if (hypothesisTrue) {
            return supportsHypothesis ? baseLikelihood : 1 - baseLikelihood * 0.5;
        }
        else {
            return !supportsHypothesis ? baseLikelihood : 1 - baseLikelihood * 0.5;
        }
    }
    /**
     * Get quality factor for different evidence quality levels
     */
    getQualityFactor(quality) {
        switch (quality) {
            case "high":
                return 1.0;
            case "medium":
                return 0.6;
            case "low":
                return 0.3;
            case "speculative":
                return 0.1;
            default:
                return 0.5;
        }
    }
    /**
     * Get probability history for a proposition
     */
    getHistory(proposition) {
        return this.probabilityHistory.get(proposition) ?? [];
    }
    /**
     * Calculate convergence score based on probability stability
     */
    getConvergenceScore(proposition) {
        const history = this.probabilityHistory.get(proposition);
        if (!history || history.length < 3) {
            return 0;
        }
        // Use recent history (last 5 updates)
        const recent = history.slice(-5);
        // Calculate variance
        const mean = recent.reduce((a, b) => a + b, 0) / recent.length;
        const variance = recent.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / recent.length;
        // Lower variance = higher convergence
        return Math.max(0, 1 - variance * 5);
    }
    /**
     * Get current consensus score across all tracked propositions
     */
    getOverallConsensus() {
        const scores = Array.from(this.probabilityHistory.keys()).map(prop => this.getConvergenceScore(prop));
        return scores.length > 0
            ? scores.reduce((a, b) => a + b, 0) / scores.length
            : 0;
    }
    /**
     * Reset tracking for a proposition
     */
    reset(proposition) {
        this.probabilityHistory.delete(proposition);
    }
    /**
     * Reset all tracking
     */
    resetAll() {
        this.probabilityHistory.clear();
    }
}
exports.BayesianUpdater = BayesianUpdater;
// ============================================================================
// HELPER FUNCTIONS
// ============================================================================
/**
 * Calculate Bayesian update manually
 */
function bayesianUpdate(prior, likelihood, falseLikelihood) {
    const numerator = likelihood * prior;
    const denominator = likelihood * prior + falseLikelihood * (1 - prior);
    return denominator > 0 ? numerator / denominator : prior;
}
/**
 * Calculate log-odds (useful for combining multiple pieces of evidence)
 */
function toLogOdds(probability) {
    return Math.log(probability / (1 - probability));
}
/**
 * Convert log-odds back to probability
 */
function fromLogOdds(logOdds) {
    return 1 / (1 + Math.exp(-logOdds));
}
/**
 * Combine multiple probabilities using log-odds
 */
function combineProbabilities(probabilities) {
    const logOdds = probabilities.map(toLogOdds);
    const combinedLogOdds = logOdds.reduce((a, b) => a + b, 0);
    return fromLogOdds(combinedLogOdds);
}
//# sourceMappingURL=bayesian-updater.js.map