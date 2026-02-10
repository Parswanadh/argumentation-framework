"use strict";
/**
 * Evidence Hunter - Searches for supporting/refuting data
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.EvidenceHunterAgent = void 0;
const base_agent_js_1 = require("./base-agent.js");
const types_js_1 = require("../debate/types.js");
class EvidenceHunterAgent extends base_agent_js_1.BaseDebateAgent {
    constructor(config) {
        super("evidence_hunter", config);
    }
    /**
     * Hunt for evidence based on current debate state
     */
    async huntEvidence(state) {
        const prompt = this.buildEvidencePrompt(state);
        const response = await this.callLLM(prompt);
        return this.parseEvidence(response, state);
    }
    buildEvidencePrompt(state) {
        let prompt = `Find and evaluate evidence for the debate on: ${state.proposition}\n\n`;
        if (state.arguments.length > 0) {
            prompt += `ARGUMENTS IN DEBATE:\n`;
            for (const arg of state.arguments.slice(-5)) {
                prompt += `\n[${arg.agentRole}] ${arg.stance}\n`;
                prompt += `${arg.content.substring(0, 150)}...\n`;
            }
        }
        prompt += `\nFor each piece of evidence, provide:\n`;
        prompt += `1. EVIDENCE: The factual content\n`;
        prompt += `2. SOURCE: Where it comes from\n`;
        prompt += `3. RELIABILITY: 0-1 assessment of source reliability\n`;
        prompt += `4. RELEVANCE: 0-1 assessment of relevance to the debate\n`;
        prompt += `5. QUALITY: (high/medium/low/speculative)\n`;
        prompt += `6. SUPPORTS: Which arguments it supports (affirmative or negative)\n`;
        prompt += `7. TYPE: (factual/statistical/expert_testimony/historical/analogical/theoretical)\n\n`;
        prompt += `Be neutral - find evidence for BOTH sides. Truth matters more than winning.`;
        return [{
                role: "user",
                content: prompt,
            }];
    }
    parseEvidence(response, state) {
        const evidenceItems = [];
        const blocks = response.split(/EVIDENCE:\s*/i).filter(b => b.trim().length > 20);
        for (const block of blocks) {
            const content = block.match(/^([^\n]+)/)?.[1] || block.substring(0, 200);
            const source = block.match(/SOURCE:\s*([^\n]+)/i)?.[1] || "Unknown";
            const reliability = parseFloat(block.match(/RELIABILITY:\s*(\d+\.?\d*)/i)?.[1] || "0.5");
            const relevance = parseFloat(block.match(/RELEVANCE:\s*(\d+\.?\d*)/i)?.[1] || "0.5");
            const qualityStr = block.match(/QUALITY:\s*(\w+)/i)?.[1] || "medium";
            const supportsStr = block.match(/SUPPORTS:\s*([^\n]+)/i)?.[1] || "";
            const typeStr = block.match(/TYPE:\s*(\w+)/i)?.[1] || "factual";
            evidenceItems.push({
                id: this.generateEvidenceId(),
                type: this.parseEvidenceType(typeStr),
                quality: this.parseEvidenceQuality(qualityStr),
                content: content.trim(),
                source: source.trim(),
                sourceReliability: Math.min(1, Math.max(0, reliability)),
                relevanceScore: Math.min(1, Math.max(0, relevance)),
                supportingArguments: [],
                refutingArguments: [],
                timestamp: Date.now(),
            });
        }
        // Link evidence to arguments based on stance mentioned
        for (let i = 0; i < evidenceItems.length; i++) {
            const evi = evidenceItems[i];
            const supportsStr = blocks[i].match(/SUPPORTS:\s*([^\n]+)/i)?.[1] || "";
            const stance = supportsStr.toLowerCase();
            if (stance.includes("affirmative") || stance.includes("support") || stance.includes("proposition")) {
                evi.supportingArguments = state.arguments
                    .filter(a => a.agentRole === "affirmative")
                    .map(a => a.id);
                evi.refutingArguments = state.arguments
                    .filter(a => a.agentRole === "negative")
                    .map(a => a.id);
            }
            else if (stance.includes("negative") || stance.includes("oppose") || stance.includes("against")) {
                evi.supportingArguments = state.arguments
                    .filter(a => a.agentRole === "negative")
                    .map(a => a.id);
                evi.refutingArguments = state.arguments
                    .filter(a => a.agentRole === "affirmative")
                    .map(a => a.id);
            }
        }
        return evidenceItems.length > 0 ? evidenceItems : [this.createDefaultEvidence(state)];
    }
    parseEvidenceType(typeStr) {
        const normalized = typeStr.toLowerCase().replace(/\s+/g, "_");
        switch (normalized) {
            case "factual": return types_js_1.EvidenceType.FACTUAL;
            case "statistical": return types_js_1.EvidenceType.STATISTICAL;
            case "expert_testimony": return types_js_1.EvidenceType.EXPERT_TESTIMONY;
            case "historical": return types_js_1.EvidenceType.HISTORICAL;
            case "analogical": return types_js_1.EvidenceType.ANALOGICAL;
            case "theoretical": return types_js_1.EvidenceType.THEORETICAL;
            default: return types_js_1.EvidenceType.FACTUAL;
        }
    }
    parseEvidenceQuality(qualityStr) {
        const normalized = qualityStr.toLowerCase();
        if (normalized.includes("high"))
            return types_js_1.EvidenceQuality.HIGH;
        if (normalized.includes("low"))
            return types_js_1.EvidenceQuality.LOW;
        if (normalized.includes("speculative"))
            return types_js_1.EvidenceQuality.SPECULATIVE;
        return types_js_1.EvidenceQuality.MEDIUM;
    }
    createDefaultEvidence(state) {
        return {
            id: this.generateEvidenceId(),
            type: types_js_1.EvidenceType.FACTUAL,
            quality: types_js_1.EvidenceQuality.MEDIUM,
            content: "Standard evidence review - no specific evidence provided",
            source: "Debate analysis",
            sourceReliability: 0.5,
            relevanceScore: 0.5,
            supportingArguments: [],
            refutingArguments: [],
            timestamp: Date.now(),
        };
    }
    getStance() {
        return "neutral";
    }
    parseArgument(response, state) {
        // Evidence hunter doesn't generate traditional arguments
        throw new Error("EvidenceHunter should use huntEvidence() instead of generateArgument()");
    }
}
exports.EvidenceHunterAgent = EvidenceHunterAgent;
//# sourceMappingURL=evidence-hunter.js.map