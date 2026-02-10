"use strict";
/**
 * Consensus Detector Agent - Determines when arguments converged
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConsensusDetectorAgent = void 0;
const base_agent_js_1 = require("./base-agent.js");
class ConsensusDetectorAgent extends base_agent_js_1.BaseDebateAgent {
    consensusHistory = [];
    constructor(config) {
        super("consensus_detector", config);
    }
    /**
     * Check if the debate has reached consensus
     */
    async checkConsensus(state) {
        const prompt = this.buildConsensusPrompt(state);
        const response = await this.callLLM(prompt);
        const metrics = this.parseConsensus(response, state);
        this.consensusHistory.push(metrics.score);
        return metrics;
    }
    /**
     * Get recommendation on whether to continue the debate
     */
    async shouldContinue(state) {
        const metrics = await this.checkConsensus(state);
        // Continue if:
        // 1. Consensus is below threshold
        // 2. Round limit not reached
        // 3. New arguments are still being generated
        const consensusThreshold = 0.85;
        const belowThreshold = metrics.score < consensusThreshold;
        const roundLimitNotReached = state.round < state.maxRounds;
        const hasNewArguments = this.hasNovelArguments(state);
        return belowThreshold && roundLimitNotReached && hasNewArguments;
    }
    buildConsensusPrompt(state) {
        let prompt = `Assess consensus for the debate on: ${state.proposition}\n\n`;
        prompt += `DEBATE STATE:\n`;
        prompt += `- Round: ${state.round} of ${state.maxRounds}\n`;
        prompt += `- Total arguments: ${state.arguments.length}\n`;
        prompt += `- Evidence items: ${state.evidence.length}\n\n`;
        const currentProb = state.probabilities.get(state.proposition);
        if (currentProb) {
            prompt += `CURRENT PROBABILITY: ${(currentProb.probability * 100).toFixed(1)}%\n`;
            prompt += `CONFIDENCE INTERVAL: [${(currentProb.lowerBound * 100).toFixed(1)}%, ${(currentProb.upperBound * 100).toFixed(1)}%]\n\n`;
        }
        if (state.arguments.length > 0) {
            prompt += `RECENT ARGUMENTS:\n`;
            for (const arg of state.arguments.slice(-5)) {
                prompt += `\n[${arg.agentRole}] ${arg.stance.toUpperCase()}\n`;
                prompt += `Confidence: ${(arg.confidence * 100).toFixed(1)}%\n`;
                prompt += `${arg.conclusion || arg.content.substring(0, 100)}...\n`;
            }
        }
        prompt += `\nAssess:\n`;
        prompt += `1. CONSENSUS_SCORE: 0-1, how much agreement exists\n`;
        prompt += `2. CONVERGENCE: 0-1, rate of convergence (how quickly stabilizing)\n`;
        prompt += `3. STABILITY: 0-1, how stable the consensus is (would new info change it?)\n`;
        prompt += `4. AGREEMENT_RATIO: 0-1, ratio of agreeing to disagreeing positions\n`;
        prompt += `5. ANALYSIS: Brief explanation of consensus state\n\n`;
        prompt += `Format:\n`;
        prompt += `CONSENSUS_SCORE: 0.XX\n`;
        prompt += `CONVERGENCE: 0.XX\n`;
        prompt += `STABILITY: 0.XX\n`;
        prompt += `AGREEMENT_RATIO: 0.XX\n`;
        prompt += `ANALYSIS: [your assessment]`;
        return [{
                role: "user",
                content: prompt,
            }];
    }
    parseConsensus(response, state) {
        const score = parseFloat(response.match(/CONSENSUS_SCORE:\s*(\d+\.?\d*)/i)?.[1] || "0.5");
        const convergence = parseFloat(response.match(/CONVERGENCE:\s*(\d+\.?\d*)/i)?.[1] || "0.5");
        const stability = parseFloat(response.match(/STABILITY:\s*(\d+\.?\d*)/i)?.[1] || "0.5");
        const agreementRatio = parseFloat(response.match(/AGREEMENT_RATIO:\s*(\d+\.?\d*)/i)?.[1] || "0.5");
        const analysis = response.match(/ANALYSIS:\s*(.+)/is)?.[1] || "";
        return {
            score: Math.min(1, Math.max(0, score)),
            convergence: Math.min(1, Math.max(0, convergence)),
            stability: Math.min(1, Math.max(0, stability)),
            agreementRatio: Math.min(1, Math.max(0, agreementRatio)),
            lastCalculated: Date.now(),
        };
    }
    /**
     * Check if there are novel arguments (not just repetitions)
     */
    hasNovelArguments(state) {
        if (state.arguments.length < 2) {
            return true;
        }
        // Compare recent arguments with older ones for novelty
        const recent = state.arguments.slice(-3);
        const older = state.arguments.slice(0, -3);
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
                return true;
            }
        }
        return false;
    }
    /**
     * Simple similarity calculation between texts
     */
    calculateSimilarity(text1, text2) {
        const words1 = new Set(text1.toLowerCase().split(/\s+/));
        const words2 = new Set(text2.toLowerCase().split(/\s+/));
        const intersection = new Set([...words1].filter(x => words2.has(x)));
        const union = new Set([...words1, ...words2]);
        return union.size > 0 ? intersection.size / union.size : 0;
    }
    getStance() {
        return "neutral";
    }
    parseArgument(response, state) {
        throw new Error("ConsensusDetector should use checkConsensus() instead of generateArgument()");
    }
}
exports.ConsensusDetectorAgent = ConsensusDetectorAgent;
//# sourceMappingURL=consensus-detector-agent.js.map