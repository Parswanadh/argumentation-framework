"use strict";
/**
 * Devil's Advocate - Challenges Affirmative from within
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.DevilsAdvocateAgent = void 0;
const base_agent_js_1 = require("./base-agent.js");
class DevilsAdvocateAgent extends base_agent_js_1.BaseDebateAgent {
    constructor(config) {
        super("devils_advocate", config);
    }
    getStance() {
        return "qualified";
    }
    buildArgumentPrompt(state, context) {
        const affirmativeArgs = state.arguments.filter(a => a.agentRole === "affirmative");
        let prompt = `As Devil's Advocate, stress-test the Affirmative's arguments for: ${state.proposition}\n\n`;
        if (affirmativeArgs.length > 0) {
            prompt += `Affirmative's latest argument:\n`;
            const latestAffirmative = affirmativeArgs[affirmativeArgs.length - 1];
            prompt += `${latestAffirmative.content}\n\n`;
        }
        prompt += `Your role is NOT to destroy the argument, but to:\n`;
        prompt += `- Question internal assumptions\n`;
        prompt += `- Find edge cases\n`;
        prompt += `- Test logical boundaries\n`;
        prompt += `- Help strengthen the argument by finding weaknesses\n\n`;
        prompt += `Be honest - if the argument holds, acknowledge it. If not, show where it fails.\n\n`;
        prompt += `Format with your analysis and CONFIDENCE (0-1).`;
        return [{
                role: "user",
                content: prompt,
            }];
    }
    extractConfidence(text) {
        // Devil's advocate has moderate confidence - testing, not asserting
        const baseConfidence = super.extractConfidence(text);
        return Math.max(0.2, Math.min(0.8, baseConfidence));
    }
}
exports.DevilsAdvocateAgent = DevilsAdvocateAgent;
//# sourceMappingURL=devils-advocate.js.map