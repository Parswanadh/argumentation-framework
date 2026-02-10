"use strict";
/**
 * Negative Agent - Attacks the proposition with strongest counterarguments
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.NegativeAgent = void 0;
const base_agent_js_1 = require("./base-agent.js");
class NegativeAgent extends base_agent_js_1.BaseDebateAgent {
    constructor(config) {
        super("negative", config);
    }
    getStance() {
        return "opposing";
    }
    buildArgumentPrompt(state, context) {
        const affirmativeArgs = state.arguments.filter(a => a.agentRole === "affirmative");
        let prompt = `ATTACK THE PROPOSITION: ${state.proposition}\n\n`;
        if (affirmativeArgs.length > 0) {
            prompt += `The Affirmative agent has argued:\n`;
            for (const arg of affirmativeArgs.slice(-3)) {
                prompt += `\n- ${arg.conclusion || arg.content.substring(0, 100)}...\n`;
            }
            prompt += `\nFind and expose weaknesses in these arguments.\n`;
        }
        else {
            prompt += `Provide your strongest counterargument.\n`;
        }
        prompt += `\nFocus on:\n`;
        prompt += `- Weak premises\n`;
        prompt += `- Logical fallacies\n`;
        prompt += `- Lack of evidence\n`;
        prompt += `- Alternative explanations\n\n`;
        prompt += `Format with clear PREMISES and CONCLUSION, and include your CONFIDENCE (0-1) in your critique.`;
        return [{
                role: "user",
                content: prompt,
            }];
    }
    extractConfidence(text) {
        // Negative agent expresses confidence in the NEGATION of the proposition
        const baseConfidence = super.extractConfidence(text);
        return Math.max(0.3, baseConfidence); // Minimum 0.3 confidence in critique
    }
    detectFallacies(text) {
        // Negative agent is extra sensitive to fallacies
        return super.detectFallacies(text);
    }
}
exports.NegativeAgent = NegativeAgent;
//# sourceMappingURL=negative-agent.js.map