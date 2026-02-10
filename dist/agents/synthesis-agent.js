"use strict";
/**
 * Synthesis Agent - Extracts truth from dialectical exchange
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.SynthesisAgent = void 0;
const base_agent_js_1 = require("./base-agent.js");
class SynthesisAgent extends base_agent_js_1.BaseDebateAgent {
    constructor(config) {
        super("synthesis", config);
    }
    /**
     * Generate the final synthesis of the debate
     */
    async generateSynthesis(state) {
        const prompt = this.buildSynthesisPrompt(state);
        const response = await this.callLLM(prompt);
        return this.parseSynthesis(response, state);
    }
    buildSynthesisPrompt(state) {
        const affirmativeArgs = state.arguments.filter(a => a.agentRole === "affirmative");
        const negativeArgs = state.arguments.filter(a => a.agentRole === "negative");
        let prompt = `Synthesize the truth from this adversarial debate.\n\n`;
        prompt += `PROPOSITION: ${state.proposition}\n`;
        prompt += `ROUNDS COMPLETED: ${state.round}\n\n`;
        const currentProb = state.probabilities.get(state.proposition);
        if (currentProb) {
            prompt += `FINAL PROBABILITY: ${(currentProb.probability * 100).toFixed(1)}%\n`;
            prompt += `CONFIDENCE: ${(currentProb.confidence * 100).toFixed(1)}%\n\n`;
        }
        prompt += `=== AFFIRMATIVE ARGUMENTS ===\n`;
        for (const arg of affirmativeArgs) {
            prompt += `\n${arg.content}\n`;
        }
        prompt += `\n=== NEGATIVE ARGUMENTS ===\n`;
        for (const arg of negativeArgs) {
            prompt += `\n${arg.content}\n`;
        }
        prompt += `\n=== EVIDENCE ===\n`;
        for (const evi of state.evidence) {
            prompt += `- ${evi.content} (Quality: ${evi.quality}, Relevance: ${(evi.relevanceScore * 100).toFixed(0)}%)\n`;
        }
        prompt += `\n=== SYNTHESIS REQUIREMENTS ===\n`;
        prompt += `Extract the truth that emerged from this dialectical exchange.\n\n`;
        prompt += `Provide:\n`;
        prompt += `1. TRUTH: What is actually true about the proposition?\n`;
        prompt += `2. CONFIDENCE: 0-1 confidence in this truth assessment\n`;
        prompt += `3. KEY_INSIGHTS: What insights emerged from adversarial examination?\n`;
        prompt += `4. CONCLUSION: Final conclusion about the proposition\n`;
        prompt += `5. COUNTERPOINTS: Strongest remaining counterarguments\n`;
        prompt += `6. UNCERTAINTIES: What remains uncertain?\n`;
        prompt += `7. RECOMMENDATIONS: How should we proceed given this truth?\n\n`;
        prompt += `Format:\n`;
        prompt += `TRUTH: [statement]\n`;
        prompt += `CONFIDENCE: 0.XX\n`;
        prompt += `KEY_INSIGHTS:\n`;
        prompt += `- [insight 1]\n`;
        prompt += `- [insight 2]\n`;
        prompt += `CONCLUSION: [final conclusion]\n`;
        prompt += `COUNTERPOINTS:\n`;
        prompt += `- [counterpoint 1]\n`;
        prompt += `UNCERTAINTIES:\n`;
        prompt += `- [uncertainty 1]\n`;
        prompt += `RECOMMENDATIONS:\n`;
        prompt += `- [recommendation 1]\n`;
        return [{
                role: "user",
                content: prompt,
            }];
    }
    parseSynthesis(response, state) {
        const truth = response.match(/TRUTH:\s*(.+?)(?=\n\s*CONFIDENCE:|$)/is)?.[1]?.trim() || "";
        const confidence = parseFloat(response.match(/CONFIDENCE:\s*(\d+\.?\d*)/i)?.[1] || "0.5");
        const conclusion = response.match(/CONCLUSION:\s*(.+?)(?=\n\s*COUNTERPOINTS:|$)/is)?.[1]?.trim() || "";
        const keyInsights = this.extractListItems(response, "KEY_INSIGHTS", "CONCLUSION");
        const counterpoints = this.extractListItems(response, "COUNTERPOINTS", "UNCERTAINTIES");
        const uncertainties = this.extractListItems(response, "UNCERTAINTIES", "RECOMMENDATIONS");
        const recommendations = this.extractListItems(response, "RECOMMENDATIONS", null);
        const currentProb = state.probabilities.get(state.proposition);
        const consensus = state.consensus;
        const quality = state.quality;
        return {
            proposition: state.proposition,
            truth,
            confidence: Math.min(1, Math.max(0, confidence)),
            probability: currentProb?.probability ?? 0.5,
            qualityScore: quality?.overall ?? 0.5,
            consensusScore: consensus?.score ?? 0.5,
            conclusion,
            counterpoints,
            remainingUncertainties: uncertainties,
            recommendations,
        };
    }
    extractListItems(response, sectionStart, sectionEnd) {
        const items = [];
        const startIdx = response.toLowerCase().indexOf(sectionStart.toLowerCase());
        if (startIdx === -1)
            return items;
        let endIdx = response.length;
        if (sectionEnd) {
            const endIdxFound = response.toLowerCase().indexOf(sectionEnd.toLowerCase(), startIdx);
            if (endIdxFound > startIdx) {
                endIdx = endIdxFound;
            }
        }
        const section = response.substring(startIdx, endIdx);
        const lines = section.split("\n");
        for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed.startsWith("-") || trimmed.startsWith("*")) {
                const item = trimmed.replace(/^[-*]\s*/, "").trim();
                if (item && item.length > 3 && !item.toLowerCase().startsWith("key_insights")) {
                    items.push(item);
                }
            }
        }
        return items;
    }
    getStance() {
        return "neutral";
    }
}
exports.SynthesisAgent = SynthesisAgent;
//# sourceMappingURL=synthesis-agent.js.map