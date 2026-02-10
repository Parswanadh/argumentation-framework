"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseDebateAgent = exports.parseStructuredArgument = exports.DEBATE_TEMPLATES = exports.formatDebateMessage = exports.getAllSystemPrompts = exports.getSystemPrompt = exports.setDefaultClient = exports.getDefaultClient = exports.createLLMClient = exports.LLMClient = exports.MetaCriticAgent = exports.SynthesisAgent = exports.ConsensusDetectorAgent = exports.BayesianUpdaterAgent = exports.EvidenceHunterAgent = exports.SteelManAgent = exports.DevilsAdvocateAgent = exports.NegativeAgent = exports.AffirmativeAgent = exports.PropositionAgent = exports.EvidenceQuality = exports.EvidenceType = exports.ArgumentStance = exports.DebateStatus = exports.DebateRole = exports.shouldContinueDebate = exports.getConsensusMetrics = exports.checkConsensus = exports.ConsensusDetector = exports.combineProbabilities = exports.fromLogOdds = exports.toLogOdds = exports.bayesianUpdate = exports.BayesianUpdater = exports.orchestrateDebate = exports.createOrchestrator = exports.DebateOrchestrator = void 0;
// ============================================================================
// EXPORTS
// ============================================================================
// Main orchestrator
var orchestrator_js_1 = require("./debate/orchestrator.js");
Object.defineProperty(exports, "DebateOrchestrator", { enumerable: true, get: function () { return orchestrator_js_1.DebateOrchestrator; } });
Object.defineProperty(exports, "createOrchestrator", { enumerable: true, get: function () { return orchestrator_js_1.createOrchestrator; } });
Object.defineProperty(exports, "orchestrateDebate", { enumerable: true, get: function () { return orchestrator_js_1.orchestrateDebate; } });
// Standalone modules
var bayesian_updater_js_1 = require("./debate/bayesian-updater.js");
Object.defineProperty(exports, "BayesianUpdater", { enumerable: true, get: function () { return bayesian_updater_js_1.BayesianUpdater; } });
Object.defineProperty(exports, "bayesianUpdate", { enumerable: true, get: function () { return bayesian_updater_js_1.bayesianUpdate; } });
Object.defineProperty(exports, "toLogOdds", { enumerable: true, get: function () { return bayesian_updater_js_1.toLogOdds; } });
Object.defineProperty(exports, "fromLogOdds", { enumerable: true, get: function () { return bayesian_updater_js_1.fromLogOdds; } });
Object.defineProperty(exports, "combineProbabilities", { enumerable: true, get: function () { return bayesian_updater_js_1.combineProbabilities; } });
var consensus_detector_js_1 = require("./debate/consensus-detector.js");
Object.defineProperty(exports, "ConsensusDetector", { enumerable: true, get: function () { return consensus_detector_js_1.ConsensusDetector; } });
Object.defineProperty(exports, "checkConsensus", { enumerable: true, get: function () { return consensus_detector_js_1.checkConsensus; } });
Object.defineProperty(exports, "getConsensusMetrics", { enumerable: true, get: function () { return consensus_detector_js_1.getConsensusMetrics; } });
Object.defineProperty(exports, "shouldContinueDebate", { enumerable: true, get: function () { return consensus_detector_js_1.shouldContinueDebate; } });
// Export enums (these are both types and values)
var types_js_1 = require("./debate/types.js");
Object.defineProperty(exports, "DebateRole", { enumerable: true, get: function () { return types_js_1.DebateRole; } });
Object.defineProperty(exports, "DebateStatus", { enumerable: true, get: function () { return types_js_1.DebateStatus; } });
Object.defineProperty(exports, "ArgumentStance", { enumerable: true, get: function () { return types_js_1.ArgumentStance; } });
Object.defineProperty(exports, "EvidenceType", { enumerable: true, get: function () { return types_js_1.EvidenceType; } });
Object.defineProperty(exports, "EvidenceQuality", { enumerable: true, get: function () { return types_js_1.EvidenceQuality; } });
// Agents
var proposition_agent_js_1 = require("./agents/proposition-agent.js");
Object.defineProperty(exports, "PropositionAgent", { enumerable: true, get: function () { return proposition_agent_js_1.PropositionAgent; } });
var affirmative_agent_js_1 = require("./agents/affirmative-agent.js");
Object.defineProperty(exports, "AffirmativeAgent", { enumerable: true, get: function () { return affirmative_agent_js_1.AffirmativeAgent; } });
var negative_agent_js_1 = require("./agents/negative-agent.js");
Object.defineProperty(exports, "NegativeAgent", { enumerable: true, get: function () { return negative_agent_js_1.NegativeAgent; } });
var devils_advocate_js_1 = require("./agents/devils-advocate.js");
Object.defineProperty(exports, "DevilsAdvocateAgent", { enumerable: true, get: function () { return devils_advocate_js_1.DevilsAdvocateAgent; } });
var steelman_agent_js_1 = require("./agents/steelman-agent.js");
Object.defineProperty(exports, "SteelManAgent", { enumerable: true, get: function () { return steelman_agent_js_1.SteelManAgent; } });
var evidence_hunter_js_1 = require("./agents/evidence-hunter.js");
Object.defineProperty(exports, "EvidenceHunterAgent", { enumerable: true, get: function () { return evidence_hunter_js_1.EvidenceHunterAgent; } });
var bayesian_updater_agent_js_1 = require("./agents/bayesian-updater-agent.js");
Object.defineProperty(exports, "BayesianUpdaterAgent", { enumerable: true, get: function () { return bayesian_updater_agent_js_1.BayesianUpdaterAgent; } });
var consensus_detector_agent_js_1 = require("./agents/consensus-detector-agent.js");
Object.defineProperty(exports, "ConsensusDetectorAgent", { enumerable: true, get: function () { return consensus_detector_agent_js_1.ConsensusDetectorAgent; } });
var synthesis_agent_js_1 = require("./agents/synthesis-agent.js");
Object.defineProperty(exports, "SynthesisAgent", { enumerable: true, get: function () { return synthesis_agent_js_1.SynthesisAgent; } });
var meta_critic_agent_js_1 = require("./agents/meta-critic-agent.js");
Object.defineProperty(exports, "MetaCriticAgent", { enumerable: true, get: function () { return meta_critic_agent_js_1.MetaCriticAgent; } });
// LLM
var client_js_1 = require("./llm/client.js");
Object.defineProperty(exports, "LLMClient", { enumerable: true, get: function () { return client_js_1.LLMClient; } });
Object.defineProperty(exports, "createLLMClient", { enumerable: true, get: function () { return client_js_1.createLLMClient; } });
Object.defineProperty(exports, "getDefaultClient", { enumerable: true, get: function () { return client_js_1.getDefaultClient; } });
Object.defineProperty(exports, "setDefaultClient", { enumerable: true, get: function () { return client_js_1.setDefaultClient; } });
var prompts_js_1 = require("./llm/prompts.js");
Object.defineProperty(exports, "getSystemPrompt", { enumerable: true, get: function () { return prompts_js_1.getSystemPrompt; } });
Object.defineProperty(exports, "getAllSystemPrompts", { enumerable: true, get: function () { return prompts_js_1.getAllSystemPrompts; } });
Object.defineProperty(exports, "formatDebateMessage", { enumerable: true, get: function () { return prompts_js_1.formatDebateMessage; } });
Object.defineProperty(exports, "DEBATE_TEMPLATES", { enumerable: true, get: function () { return prompts_js_1.DEBATE_TEMPLATES; } });
Object.defineProperty(exports, "parseStructuredArgument", { enumerable: true, get: function () { return prompts_js_1.parseStructuredArgument; } });
// Base agent
var base_agent_js_1 = require("./agents/base-agent.js");
Object.defineProperty(exports, "BaseDebateAgent", { enumerable: true, get: function () { return base_agent_js_1.BaseDebateAgent; } });
//# sourceMappingURL=index.js.map