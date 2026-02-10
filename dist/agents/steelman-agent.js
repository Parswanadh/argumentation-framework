"use strict";
/**
 * Steel-Man Agent - Creates strongest version of opposing view
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.SteelManAgent = void 0;
const base_agent_js_1 = require("./base-agent.js");
class SteelManAgent extends base_agent_js_1.BaseDebateAgent {
    constructor(config) {
        super("steel_man", config);
    }
    getStance() {
        return "neutral";
    }
    buildArgumentPrompt(state, context) {
        const negativeArgs = state.arguments.filter(a => a.agentRole === "negative" || a.agentRole === "steel_man");
        let prompt = `As Steel-Man, create the STRONGEST version of the opposition to: ${state.proposition}\n\n`;
        if (negativeArgs.length > 0) {
            prompt += `Negative's arguments so far:\n`;
            for (const arg of negativeArgs.slice(-2)) {
                prompt += `\n- ${arg.conclusion || arg.content.substring(0, 150)}...\n`;
            }
            prompt += `\nReconstruct and STRENGTHEN these arguments.\n`;
        }
        else {
            prompt += `Construct the strongest possible counterargument.\n`;
        }
        prompt += `\nYour role:\n`;
        prompt += `- Represent the opposition's BEST arguments fairly\n`;
        prompt += `- Don't attack straw men - STEEL MAN them\n`;
        prompt += `- Add support they may have missed\n`;
        prompt += `- Make their case stronger than they did\n\n`;
        prompt += `This helps find truth by testing against the strongest opposition.\n\n`;
        prompt += `Format your steel-manned argument with PREMISES, CONCLUSION, and CONFIDENCE (0-1).`;
        return [{
                role: "user",
                content: prompt,
            }];
    }
    extractConfidence(text) {
        // Steel-man expresses confidence in the strengthened opposition
        const baseConfidence = super.extractConfidence(text);
        return Math.max(0.4, Math.min(0.9, baseConfidence));
    }
}
exports.SteelManAgent = SteelManAgent;
//# sourceMappingURL=steelman-agent.js.map