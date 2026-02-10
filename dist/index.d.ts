/**
 * Argumentation Framework
 *
 * A novel multi-agent architecture where truth emerges from adversarial debate, not consensus.
 *
 * @example
 * ```typescript
 * import { orchestrateDebate } from 'argumentation-framework';
 *
 * const result = await orchestrateDebate("AI will achieve human-level reasoning by 2030");
 * console.log(result.truth);
 * console.log(`Confidence: ${(result.confidence * 100).toFixed(1)}%`);
 * ```
 */
export { DebateOrchestrator, createOrchestrator, orchestrateDebate, } from "./debate/orchestrator.js";
export { BayesianUpdater, bayesianUpdate, toLogOdds, fromLogOdds, combineProbabilities, } from "./debate/bayesian-updater.js";
export { ConsensusDetector, checkConsensus, getConsensusMetrics, shouldContinueDebate, } from "./debate/consensus-detector.js";
export type { Argument, Evidence, ProbabilityDistribution, ProbabilityMap, ConsensusMetrics, QualityMetrics, DebateState, DebateResult, DebateMetadata, AgentConfig, DebateAgent, OrchestratorConfig, LLMConfig, RoundResult, DebateEvent, DebateError, ConsensusError, AgentError, LLMError, } from "./debate/types.js";
export { DebateRole, DebateStatus, ArgumentStance, EvidenceType, EvidenceQuality, } from "./debate/types.js";
export { PropositionAgent } from "./agents/proposition-agent.js";
export { AffirmativeAgent } from "./agents/affirmative-agent.js";
export { NegativeAgent } from "./agents/negative-agent.js";
export { DevilsAdvocateAgent } from "./agents/devils-advocate.js";
export { SteelManAgent } from "./agents/steelman-agent.js";
export { EvidenceHunterAgent } from "./agents/evidence-hunter.js";
export { BayesianUpdaterAgent } from "./agents/bayesian-updater-agent.js";
export { ConsensusDetectorAgent } from "./agents/consensus-detector-agent.js";
export { SynthesisAgent } from "./agents/synthesis-agent.js";
export { MetaCriticAgent } from "./agents/meta-critic-agent.js";
export { LLMClient, createLLMClient, getDefaultClient, setDefaultClient } from "./llm/client.js";
export { getSystemPrompt, getAllSystemPrompts, formatDebateMessage, DEBATE_TEMPLATES, type StructuredArgument, parseStructuredArgument, } from "./llm/prompts.js";
export { BaseDebateAgent } from "./agents/base-agent.js";
//# sourceMappingURL=index.d.ts.map