/**
 * Evidence Hunter - Searches for supporting/refuting data
 */
import { BaseDebateAgent } from "./base-agent.js";
import type { DebateState, Evidence } from "../debate/types.js";
import { EvidenceType, EvidenceQuality } from "../debate/types.js";
import type { Message } from "../llm/client.js";
export declare class EvidenceHunterAgent extends BaseDebateAgent {
    constructor(config: import("../debate/types.js").AgentConfig);
    /**
     * Hunt for evidence based on current debate state
     */
    huntEvidence(state: DebateState): Promise<Evidence[]>;
    protected buildEvidencePrompt(state: DebateState): Message[];
    protected parseEvidence(response: string, state: DebateState): Evidence[];
    protected parseEvidenceType(typeStr: string): EvidenceType;
    protected parseEvidenceQuality(qualityStr: string): EvidenceQuality;
    protected createDefaultEvidence(state: DebateState): Evidence;
    protected getStance(): import("../debate/types.js").ArgumentStance;
    protected parseArgument(response: string, state: DebateState): import("../debate/types.js").Argument;
}
//# sourceMappingURL=evidence-hunter.d.ts.map