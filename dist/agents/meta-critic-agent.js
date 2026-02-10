"use strict";
/**
 * Meta-Critic Agent - Evaluates debate quality
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.MetaCriticAgent = void 0;
const base_agent_js_1 = require("./base-agent.js");
class MetaCriticAgent extends base_agent_js_1.BaseDebateAgent {
    constructor(config) {
        super("meta_critic", config);
    }
    /**
     * Assess the quality of the debate
     */
    async assessQuality(state) {
        const prompt = this.buildQualityAssessmentPrompt(state);
        const response = await this.callLLM(prompt);
        return this.parseQualityAssessment(response, state);
    }
    buildQualityAssessmentPrompt(state) {
        let prompt = `Assess the quality of this debate.\n\n`;
        prompt += `PROPOSITION: ${state.proposition}\n`;
        prompt += `ROUNDS: ${state.round}\n`;
        prompt += `ARGUMENTS: ${state.arguments.length}\n`;
        prompt += `EVIDENCE: ${state.evidence.length}\n\n`;
        // Build a condensed transcript
        prompt += `=== DEBATE TRANSCRIPT ===\n`;
        for (const arg of state.arguments) {
            prompt += `\n[Round ${arg.round}] ${arg.agentRole} (${arg.stance})\n`;
            prompt += `${arg.content.substring(0, 200)}...\n`;
            if (arg.fallaciesDetected && arg.fallaciesDetected.length > 0) {
                prompt += `Fallacies: ${arg.fallaciesDetected.join(", ")}\n`;
            }
        }
        // Count fallacies across all arguments
        const allFallacies = state.arguments.flatMap(a => a.fallaciesDetected || []);
        prompt += `\n=== FALLACY ANALYSIS ===\n`;
        prompt += `Total fallacies detected: ${allFallacies.length}\n`;
        const fallacyCounts = {};
        for (const f of allFallacies) {
            fallacyCounts[f] = (fallacyCounts[f] || 0) + 1;
        }
        for (const [fallacy, count] of Object.entries(fallacyCounts)) {
            prompt += `- ${fallacy}: ${count}\n`;
        }
        prompt += `\n=== QUALITY ASSESSMENT ===\n`;
        prompt += `Assess:\n`;
        prompt += `1. OVERALL: Overall quality (0-1)\n`;
        prompt += `2. ARGUMENT_QUALITY: Strength and validity of arguments (0-1)\n`;
        prompt += `3. EVIDENCE_QUALITY: Quality and relevance of evidence (0-1)\n`;
        prompt += `4. REASONING_DEPTH: Depth of reasoning demonstrated (0-1)\n`;
        prompt += `5. BIAS_SCORE: Bias present (0-1, lower is better)\n`;
        prompt += `6. ANALYSIS: Brief quality assessment\n\n`;
        prompt += `Format:\n`;
        prompt += `OVERALL: 0.XX\n`;
        prompt += `ARGUMENT_QUALITY: 0.XX\n`;
        prompt += `EVIDENCE_QUALITY: 0.XX\n`;
        prompt += `REASONING_DEPTH: 0.XX\n`;
        prompt += `BIAS_SCORE: 0.XX\n`;
        prompt += `ANALYSIS: [your assessment]`;
        return [{
                role: "user",
                content: prompt,
            }];
    }
    parseQualityAssessment(response, state) {
        const overall = parseFloat(response.match(/OVERALL:\s*(\d+\.?\d*)/i)?.[1] || "0.5");
        const argumentQuality = parseFloat(response.match(/ARGUMENT_QUALITY:\s*(\d+\.?\d*)/i)?.[1] || "0.5");
        const evidenceQuality = parseFloat(response.match(/EVIDENCE_QUALITY:\s*(\d+\.?\d*)/i)?.[1] || "0.5");
        const reasoningDepth = parseFloat(response.match(/REASONING_DEPTH:\s*(\d+\.?\d*)/i)?.[1] || "0.5");
        const biasScore = parseFloat(response.match(/BIAS_SCORE:\s*(\d+\.?\d*)/i)?.[1] || "0.5");
        const allFallacies = state.arguments.flatMap(a => a.fallaciesDetected || []);
        return {
            overall: Math.min(1, Math.max(0, overall)),
            argumentQuality: Math.min(1, Math.max(0, argumentQuality)),
            evidenceQuality: Math.min(1, Math.max(0, evidenceQuality)),
            reasoningDepth: Math.min(1, Math.max(0, reasoningDepth)),
            biasScore: Math.min(1, Math.max(0, biasScore)),
            fallacyCount: allFallacies.length,
            lastCalculated: Date.now(),
        };
    }
    getStance() {
        return "neutral";
    }
    parseArgument(response, state) {
        throw new Error("MetaCritic should use assessQuality() instead of generateArgument()");
    }
}
exports.MetaCriticAgent = MetaCriticAgent;
//# sourceMappingURL=meta-critic-agent.js.map