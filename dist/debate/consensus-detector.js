"use strict";
/**
 * Consensus Detector - Standalone consensus detection module
 *
 * Analyzes debate state to determine if consensus has been reached
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConsensusDetector = void 0;
exports.checkConsensus = checkConsensus;
exports.getConsensusMetrics = getConsensusMetrics;
exports.shouldContinueDebate = shouldContinueDebate;
// ============================================================================
// CONSENSUS DETECTOR CLASS
// ============================================================================
class ConsensusDetector {
    /**
     * Analyze debate state and calculate consensus metrics
     */
    static analyze(state) {
        const score = this.calculateConsensusScore(state);
        const convergence = this.calculateConvergence(state);
        const stability = this.calculateStability(state);
        const agreementRatio = this.calculateAgreementRatio(state);
        return {
            score,
            convergence,
            stability,
            agreementRatio,
            lastCalculated: Date.now(),
        };
    }
    /**
     * Check if consensus threshold is met
     */
    static hasConsensus(state, threshold = 0.85) {
        const metrics = this.analyze(state);
        return metrics.score >= threshold;
    }
    /**
     * Calculate overall consensus score
     */
    static calculateConsensusScore(state) {
        const factors = [];
        // Factor 1: Probability stability (30%)
        const probStability = this.getProbabilityStability(state);
        factors.push(probStability * 0.3);
        // Factor 2: Argument agreement (25%)
        const argAgreement = this.getArgumentAgreement(state);
        factors.push(argAgreement * 0.25);
        // Factor 3: Reduced novel arguments (20%)
        const noveltyScore = this.getNoveltyScore(state);
        factors.push((1 - noveltyScore) * 0.2);
        // Factor 4: Evidence consensus (15%)
        const evidenceConsensus = this.getEvidenceConsensus(state);
        factors.push(evidenceConsensus * 0.15);
        // Factor 5: Round completion (10%)
        const roundProgress = state.round / state.maxRounds;
        factors.push(Math.min(1, roundProgress * 2) * 0.1);
        return Math.min(1, factors.reduce((a, b) => a + b, 0));
    }
    /**
     * Calculate convergence rate
     */
    static calculateConvergence(state) {
        const prob = state.probabilities.get(state.proposition);
        if (!prob) {
            return 0;
        }
        // Convergence is higher when confidence interval is narrow
        const intervalWidth = prob.upperBound - prob.lowerBound;
        const intervalScore = Math.max(0, 1 - intervalWidth * 2);
        // Also consider how quickly we're converging
        const trend = this.getConvergenceTrend(state);
        return (intervalScore + trend) / 2;
    }
    /**
     * Calculate stability of consensus
     */
    static calculateStability(state) {
        // Stability is high when recent rounds show minimal probability changes
        const recentChanges = this.getRecentProbabilityChanges(state);
        if (recentChanges.length < 2) {
            return 0.5;
        }
        const avgChange = recentChanges.reduce((a, b) => a + b, 0) / recentChanges.length;
        const stability = Math.max(0, 1 - avgChange * 10);
        return stability;
    }
    /**
     * Calculate ratio of agreeing to disagreeing positions
     */
    static calculateAgreementRatio(state) {
        const supporting = state.arguments.filter(a => a.stance === "supporting").length;
        const opposing = state.arguments.filter(a => a.stance === "opposing").length;
        if (supporting === 0 && opposing === 0) {
            return 0.5;
        }
        const total = supporting + opposing;
        // Agreement is high when one side dominates (consensus emerges)
        const dominance = Math.max(supporting, opposing) / total;
        return dominance;
    }
    // ========================================================================
    // PRIVATE ANALYSIS METHODS
    // ========================================================================
    static getProbabilityStability(state) {
        const prob = state.probabilities.get(state.proposition);
        if (!prob) {
            return 0.5;
        }
        // High confidence contributes to stability
        const confidenceScore = prob.confidence;
        // Narrow interval contributes to stability
        const intervalWidth = prob.upperBound - prob.lowerBound;
        const intervalScore = Math.max(0, 1 - intervalWidth * 2);
        return (confidenceScore + intervalScore) / 2;
    }
    static getArgumentAgreement(state) {
        if (state.arguments.length < 2) {
            return 0;
        }
        // Compare recent arguments for agreement
        const recent = state.arguments.slice(-10);
        const agreementScores = [];
        for (let i = 1; i < recent.length; i++) {
            const prev = recent[i - 1];
            const curr = recent[i];
            // Same stance indicates agreement
            if (prev.stance === curr.stance) {
                agreementScores.push(0.8);
            }
            else if (prev.stance === "neutral" || curr.stance === "neutral") {
                agreementScores.push(0.5);
            }
            else {
                agreementScores.push(0.2);
            }
        }
        return agreementScores.length > 0
            ? agreementScores.reduce((a, b) => a + b, 0) / agreementScores.length
            : 0.5;
    }
    static getNoveltyScore(state) {
        if (state.arguments.length < 3) {
            return 1; // High novelty at start
        }
        // Check if recent arguments repeat earlier ones
        const recent = state.arguments.slice(-5);
        const older = state.arguments.slice(0, -5);
        let novelCount = 0;
        for (const recentArg of recent) {
            let isNovel = true;
            for (const oldArg of older) {
                const similarity = this.calculateSimilarity(recentArg.content, oldArg.content);
                if (similarity > 0.7) {
                    isNovel = false;
                    break;
                }
            }
            if (isNovel) {
                novelCount++;
            }
        }
        return novelCount / recent.length;
    }
    static getEvidenceConsensus(state) {
        if (state.evidence.length === 0) {
            return 0.5;
        }
        // Check if evidence points in same direction
        const supporting = state.evidence.filter(e => e.supportingArguments.length > e.refutingArguments.length).length;
        const opposing = state.evidence.filter(e => e.refutingArguments.length > e.supportingArguments.length).length;
        const total = supporting + opposing;
        if (total === 0) {
            return 0.5;
        }
        return Math.max(supporting, opposing) / total;
    }
    static getConvergenceTrend(state) {
        // This would need historical probability data
        // For now, use a simple heuristic based on confidence
        const prob = state.probabilities.get(state.proposition);
        return prob?.confidence ?? 0.5;
    }
    static getRecentProbabilityChanges(state) {
        // This would need historical probability data
        // Return empty for now - would be enhanced with proper history tracking
        return [];
    }
    static calculateSimilarity(text1, text2) {
        const words1 = new Set(text1.toLowerCase().split(/\s+/));
        const words2 = new Set(text2.toLowerCase().split(/\s+/));
        const intersection = new Set([...words1].filter(x => words2.has(x)));
        const union = new Set([...words1, ...words2]);
        return union.size > 0 ? intersection.size / union.size : 0;
    }
}
exports.ConsensusDetector = ConsensusDetector;
// ============================================================================
// HELPER FUNCTIONS
// ============================================================================
/**
 * Quick consensus check
 */
function checkConsensus(state, threshold = 0.85) {
    return ConsensusDetector.hasConsensus(state, threshold);
}
/**
 * Get detailed consensus metrics
 */
function getConsensusMetrics(state) {
    return ConsensusDetector.analyze(state);
}
/**
 * Check if debate should continue
 */
function shouldContinueDebate(state, config) {
    if (state.round < config.minRounds) {
        return true;
    }
    if (state.round >= state.maxRounds) {
        return false;
    }
    return !ConsensusDetector.hasConsensus(state, config.consensusThreshold);
}
//# sourceMappingURL=consensus-detector.js.map