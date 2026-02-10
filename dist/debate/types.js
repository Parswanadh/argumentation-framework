"use strict";
/**
 * Core type definitions for the Argumentation Framework
 *
 * Truth emerges from structured conflict, not consensus.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.LLMError = exports.AgentError = exports.ConsensusError = exports.DebateError = exports.DebateStatus = exports.EvidenceQuality = exports.EvidenceType = exports.ArgumentStance = exports.DebateRole = void 0;
// ============================================================================
// ENUMS
// ============================================================================
/**
 * The role an agent plays in the debate
 */
var DebateRole;
(function (DebateRole) {
    DebateRole["PROPOSITION"] = "proposition";
    DebateRole["AFFIRMATIVE"] = "affirmative";
    DebateRole["NEGATIVE"] = "negative";
    DebateRole["DEVILS_ADVOCATE"] = "devils_advocate";
    DebateRole["STEEL_MAN"] = "steel_man";
    DebateRole["EVIDENCE_HUNTER"] = "evidence_hunter";
    DebateRole["BAYESIAN_UPDATER"] = "bayesian_updater";
    DebateRole["SYNTHESIS"] = "synthesis";
    DebateRole["CONSENSUS_DETECTOR"] = "consensus_detector";
    DebateRole["META_CRITIC"] = "meta_critic";
})(DebateRole || (exports.DebateRole = DebateRole = {}));
/**
 * The stance an argument takes relative to the proposition
 */
var ArgumentStance;
(function (ArgumentStance) {
    ArgumentStance["SUPPORTING"] = "supporting";
    ArgumentStance["OPPOSING"] = "opposing";
    ArgumentStance["NEUTRAL"] = "neutral";
    ArgumentStance["QUALIFIED"] = "qualified";
})(ArgumentStance || (exports.ArgumentStance = ArgumentStance = {}));
/**
 * The type of evidence provided
 */
var EvidenceType;
(function (EvidenceType) {
    EvidenceType["FACTUAL"] = "factual";
    EvidenceType["STATISTICAL"] = "statistical";
    EvidenceType["EXPERT_TESTIMONY"] = "expert_testimony";
    EvidenceType["HISTORICAL"] = "historical";
    EvidenceType["ANALOGICAL"] = "analogical";
    EvidenceType["THEORETICAL"] = "theoretical";
})(EvidenceType || (exports.EvidenceType = EvidenceType = {}));
/**
 * Quality of evidence
 */
var EvidenceQuality;
(function (EvidenceQuality) {
    EvidenceQuality["HIGH"] = "high";
    EvidenceQuality["MEDIUM"] = "medium";
    EvidenceQuality["LOW"] = "low";
    EvidenceQuality["SPECULATIVE"] = "speculative";
})(EvidenceQuality || (exports.EvidenceQuality = EvidenceQuality = {}));
/**
 * Debate status
 */
var DebateStatus;
(function (DebateStatus) {
    DebateStatus["INITIALIZING"] = "initializing";
    DebateStatus["IN_PROGRESS"] = "in_progress";
    DebateStatus["AWAITING_CONSENSUS"] = "awaiting_consensus";
    DebateStatus["CONVERGED"] = "converged";
    DebateStatus["MAX_ROUNDS_REACHED"] = "max_rounds_reached";
    DebateStatus["TERMINATED"] = "terminated";
})(DebateStatus || (exports.DebateStatus = DebateStatus = {}));
// ============================================================================
// ERROR TYPES
// ============================================================================
/**
 * Base error for debate-related issues
 */
class DebateError extends Error {
    code;
    constructor(message, code) {
        super(message);
        this.code = code;
        this.name = "DebateError";
    }
}
exports.DebateError = DebateError;
/**
 * Error when consensus cannot be reached
 */
class ConsensusError extends DebateError {
    constructor(message) {
        super(message, "CONSENSUS_ERROR");
        this.name = "ConsensusError";
    }
}
exports.ConsensusError = ConsensusError;
/**
 * Error when agent fails to generate response
 */
class AgentError extends DebateError {
    role;
    constructor(message, role) {
        super(message, "AGENT_ERROR");
        this.role = role;
        this.name = "AgentError";
    }
}
exports.AgentError = AgentError;
/**
 * Error when LLM API call fails
 */
class LLMError extends DebateError {
    provider;
    constructor(message, provider) {
        super(message, "LLM_ERROR");
        this.provider = provider;
        this.name = "LLMError";
    }
}
exports.LLMError = LLMError;
//# sourceMappingURL=types.js.map