"use strict";
/**
 * Affirmative Agent - Defends the proposition with strongest arguments
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.AffirmativeAgent = void 0;
const base_agent_js_1 = require("./base-agent.js");
class AffirmativeAgent extends base_agent_js_1.BaseDebateAgent {
    constructor(config) {
        super("affirmative", config);
    }
    getStance() {
        return "supporting";
    }
    buildArgumentPrompt(state, context) {
        const negativeArgs = state.arguments.filter(a => a.agentRole === "negative");
        let prompt = `DEFEND THE PROPOSITION: ${state.proposition}\n\n`;
        if (negativeArgs.length > 0) {
            prompt += `The Negative agent has raised these objections:\n`;
            for (const arg of negativeArgs.slice(-3)) {
                prompt += `\n- ${arg.conclusion || arg.content.substring(0, 100)}...\n`;
            }
            prompt += `\nRespond directly to these attacks.\n`;
        }
        else {
            prompt += `Provide your strongest argument in support.\n`;
        }
        prompt += `\nUse logical structure (premises → conclusion), cite evidence, and maintain epistemic humility.\n`;
        prompt += `Format your response with clear PREMISES and a CONCLUSION, and include your CONFIDENCE (0-1).`;
        return [{
                role: "user",
                content: prompt,
            }];
    }
    extractConfidence(text) {
        // Affirmative agent should have high baseline confidence
        const baseConfidence = super.extractConfidence(text);
        return Math.max(0.3, baseConfidence); // Minimum 0.3 for affirmative
    }
}
exports.AffirmativeAgent = AffirmativeAgent;
//# sourceMappingURL=affirmative-agent.js.map