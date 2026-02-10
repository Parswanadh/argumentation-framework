"use strict";
/**
 * Bayesian Updater Agent - Tracks probability across debate rounds
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.BayesianUpdaterAgent = void 0;
const base_agent_js_1 = require("./base-agent.js");
class BayesianUpdaterAgent extends base_agent_js_1.BaseDebateAgent {
    probabilityHistory = [];
    constructor(config) {
        super("bayesian_updater", config);
    }
    /**
     * Update probabilities based on new evidence and arguments
     */
    async updateProbabilities(state) {
        const prompt = this.buildUpdatePrompt(state);
        const response = await this.callLLM(prompt);
        return this.parseProbabilityUpdate(response, state);
    }
    buildUpdatePrompt(state) {
        const currentProb = state.probabilities.get(state.proposition);
        let prompt = `Apply Bayesian updating to the proposition: ${state.proposition}\n\n`;
        prompt += `CURRENT PROBABILITY: ${((currentProb?.probability ?? 0.5) * 100).toFixed(1)}%\n`;
        prompt += `CONFIDENCE INTERVAL: [${((currentProb?.lowerBound ?? 0.3) * 100).toFixed(1)}%, ${((currentProb?.upperBound ?? 0.7) * 100).toFixed(1)}%]\n\n`;
        if (state.arguments.length > 0) {
            prompt += `RECENT ARGUMENTS:\n`;
            for (const arg of state.arguments.slice(-5)) {
                prompt += `\n[${arg.agentRole}] Confidence: ${(arg.confidence * 100).toFixed(1)}%\n`;
                prompt += `${arg.content.substring(0, 150)}...\n`;
            }
        }
        if (state.evidence.length > 0) {
            prompt += `\nRECENT EVIDENCE:\n`;
            for (const evi of state.evidence.slice(-3)) {
                prompt += `- ${evi.content.substring(0, 100)}... (Quality: ${evi.quality}, Relevance: ${(evi.relevanceScore * 100).toFixed(0)}%)\n`;
            }
        }
        prompt += `\nUsing Bayesian reasoning, calculate:\n`;
        prompt += `1. NEW_PROBABILITY: Updated P(H|E)\n`;
        prompt += `2. CONFIDENCE: How certain you are of this probability\n`;
        prompt += `3. LOWER_BOUND: Lower confidence interval\n`;
        prompt += `4. UPPER_BOUND: Upper confidence interval\n`;
        prompt += `5. UPDATE_REASON: Brief explanation of the change\n\n`;
        prompt += `Format:\n`;
        prompt += `NEW_PROBABILITY: 0.XX\n`;
        prompt += `CONFIDENCE: 0.XX\n`;
        prompt += `LOWER_BOUND: 0.XX\n`;
        prompt += `UPPER_BOUND: 0.XX\n`;
        prompt += `UPDATE_REASON: [your reasoning]`;
        return [{
                role: "user",
                content: prompt,
            }];
    }
    parseProbabilityUpdate(response, state) {
        const probability = parseFloat(response.match(/NEW_PROBABILITY:\s*(\d+\.?\d*)/i)?.[1] || "0.5");
        const confidence = parseFloat(response.match(/CONFIDENCE:\s*(\d+\.?\d*)/i)?.[1] || "0.5");
        const lowerBound = parseFloat(response.match(/LOWER_BOUND:\s*(\d+\.?\d*)/i)?.[1] || "0.3");
        const upperBound = parseFloat(response.match(/UPPER_BOUND:\s*(\d+\.?\d*)/i)?.[1] || "0.7");
        const updateReason = response.match(/UPDATE_REASON:\s*(.+)/is)?.[1] || "Standard Bayesian update";
        this.probabilityHistory.push(probability);
        return {
            probability: Math.min(1, Math.max(0, probability)),
            confidence: Math.min(1, Math.max(0, confidence)),
            lowerBound: Math.min(1, Math.max(0, lowerBound)),
            upperBound: Math.min(1, Math.max(0, upperBound)),
            lastUpdated: Date.now(),
            updateReason: updateReason.trim(),
        };
    }
    /**
     * Get the probability history
     */
    getProbabilityHistory() {
        return [...this.probabilityHistory];
    }
    /**
     * Get consensus score based on probability stabilization
     */
    getConvergenceScore() {
        if (this.probabilityHistory.length < 3) {
            return 0;
        }
        const recent = this.probabilityHistory.slice(-5);
        const variance = this.calculateVariance(recent);
        // Low variance = high convergence
        return Math.max(0, 1 - variance * 10);
    }
    calculateVariance(values) {
        if (values.length === 0)
            return 0;
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        const squaredDiffs = values.map(v => Math.pow(v - mean, 2));
        return squaredDiffs.reduce((a, b) => a + b, 0) / values.length;
    }
    getStance() {
        return "neutral";
    }
    parseArgument(response, state) {
        throw new Error("BayesianUpdater should use updateProbabilities() instead of generateArgument()");
    }
}
exports.BayesianUpdaterAgent = BayesianUpdaterAgent;
//# sourceMappingURL=bayesian-updater-agent.js.map