/**
 * Synthesis Agent - Extracts truth from dialectical exchange
 */
import { BaseDebateAgent } from "./base-agent.js";
import type { DebateState, DebateResult, ArgumentStance } from "../debate/types.js";
import type { Message } from "../llm/client.js";
export declare class SynthesisAgent extends BaseDebateAgent {
    constructor(config: import("../debate/types.js").AgentConfig);
    /**
     * Generate the final synthesis of the debate
     */
    generateSynthesis(state: DebateState): Promise<Omit<DebateResult, "debateId" | "argumentTrace" | "evidenceSummary" | "rounds" | "duration" | "timestamp">>;
    protected buildSynthesisPrompt(state: DebateState): Message[];
    protected parseSynthesis(response: string, state: DebateState): Omit<DebateResult, "debateId" | "argumentTrace" | "evidenceSummary" | "rounds" | "duration" | "timestamp">;
    private extractListItems;
    protected getStance(): ArgumentStance;
}
//# sourceMappingURL=synthesis-agent.d.ts.map