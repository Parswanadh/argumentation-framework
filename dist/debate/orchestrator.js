"use strict";
/**
 * Debate Orchestrator - Manages the debate flow
 *
 * Coordinates all agents and manages the progression of debate rounds
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.DebateOrchestrator = void 0;
exports.createOrchestrator = createOrchestrator;
exports.orchestrateDebate = orchestrateDebate;
const types_js_1 = require("./types.js");
const proposition_agent_js_1 = require("../agents/proposition-agent.js");
const affirmative_agent_js_1 = require("../agents/affirmative-agent.js");
const negative_agent_js_1 = require("../agents/negative-agent.js");
const devils_advocate_js_1 = require("../agents/devils-advocate.js");
const steelman_agent_js_1 = require("../agents/steelman-agent.js");
const evidence_hunter_js_1 = require("../agents/evidence-hunter.js");
const bayesian_updater_agent_js_1 = require("../agents/bayesian-updater-agent.js");
const consensus_detector_agent_js_1 = require("../agents/consensus-detector-agent.js");
const synthesis_agent_js_1 = require("../agents/synthesis-agent.js");
const meta_critic_agent_js_1 = require("../agents/meta-critic-agent.js");
// ============================================================================
// ORCHESTRATOR CLASS
// ============================================================================
class DebateOrchestrator {
    config;
    agents;
    eventCallbacks;
    currentDebate;
    constructor(config = {}) {
        this.config = this.normalizeConfig(config);
        this.agents = new Map();
        this.eventCallbacks = [];
        this.currentDebate = null;
        this.initializeAgents();
    }
    // ========================================================================
    // PUBLIC METHODS
    // ========================================================================
    /**
     * Start a new debate with a given topic or proposition
     */
    async startDebate(topic) {
        const debateId = this.generateDebateId();
        const startTime = Date.now();
        // Initialize debate state
        const initialState = {
            id: debateId,
            proposition: "",
            round: 0,
            maxRounds: this.config.maxRounds,
            status: types_js_1.DebateStatus.INITIALIZING,
            arguments: [],
            evidence: [],
            probabilities: new Map(),
            consensus: null,
            quality: null,
            startTime,
            lastUpdate: startTime,
            metadata: {
                topic,
                domain: this.extractDomain(topic),
                complexity: 0.5,
                expectedUncertainty: 0.5,
                tags: [],
            },
        };
        this.currentDebate = initialState;
        this.emitEvent({ type: "round_start", timestamp: Date.now(), data: { round: 0 } });
        try {
            // Generate proposition
            const propositionAgent = this.agents.get("proposition");
            if (!propositionAgent) {
                throw new types_js_1.DebateError("Proposition agent not initialized", "AGENT_ERROR");
            }
            const propositionData = await propositionAgent.generateProposition(topic);
            this.currentDebate.proposition = propositionData.proposition;
            this.currentDebate.probabilities.set(propositionData.proposition, {
                probability: propositionData.initialProbability,
                confidence: 0.3,
                upperBound: propositionData.initialProbability + 0.2,
                lowerBound: Math.max(0, propositionData.initialProbability - 0.2),
                lastUpdated: Date.now(),
                updateReason: "Initial prior",
            });
            this.currentDebate.metadata.tags = propositionData.dimensions;
            this.currentDebate.status = types_js_1.DebateStatus.IN_PROGRESS;
            // Run debate rounds
            while (await this.shouldContinue()) {
                await this.runRound();
            }
            // Generate final synthesis
            const result = await this.finalizeDebate();
            return result;
        }
        catch (error) {
            this.currentDebate.status = types_js_1.DebateStatus.TERMINATED;
            throw new types_js_1.DebateError(`Debate failed: ${error instanceof Error ? error.message : String(error)}`, "DEBATE_ERROR");
        }
    }
    /**
     * Run a single debate round
     */
    async runRound(roundOverride) {
        if (!this.currentDebate) {
            throw new types_js_1.DebateError("No active debate", "NO_DEBATE");
        }
        const round = roundOverride ?? this.currentDebate.round + 1;
        const roundStart = Date.now();
        this.currentDebate.round = round;
        this.currentDebate.status = types_js_1.DebateStatus.IN_PROGRESS;
        this.emitEvent({ type: "round_start", timestamp: roundStart, data: { round } });
        const roundArguments = [];
        // Step 1: Affirmative and Negative generate arguments
        const affirmative = this.agents.get("affirmative");
        const negative = this.agents.get("negative");
        if (affirmative && negative) {
            const affArg = await affirmative.generateArgument(this.currentDebate);
            const negArg = await negative.generateArgument(this.currentDebate);
            this.currentDebate.arguments.push(affArg, negArg);
            roundArguments.push(affArg, negArg);
            this.emitEvent({ type: "argument_added", timestamp: Date.now(), data: affArg });
            this.emitEvent({ type: "argument_added", timestamp: Date.now(), data: negArg });
        }
        // Step 2: Devil's Advocate challenges Affirmative
        if (this.config.enableMetaCritic && round > 1) {
            const devilsAdvocate = this.agents.get("devils_advocate");
            if (devilsAdvocate) {
                const daArg = await devilsAdvocate.generateArgument(this.currentDebate);
                this.currentDebate.arguments.push(daArg);
                roundArguments.push(daArg);
                this.emitEvent({ type: "argument_added", timestamp: Date.now(), data: daArg });
            }
        }
        // Step 3: Steel-Man strengthens Negative
        if (this.config.enableMetaCritic && round > 1) {
            const steelMan = this.agents.get("steel_man");
            if (steelMan) {
                const smArg = await steelMan.generateArgument(this.currentDebate);
                this.currentDebate.arguments.push(smArg);
                roundArguments.push(smArg);
                this.emitEvent({ type: "argument_added", timestamp: Date.now(), data: smArg });
            }
        }
        // Step 4: Evidence Hunter gathers data
        if (this.config.enableEvidenceHunter) {
            const evidenceHunter = this.agents.get("evidence_hunter");
            if (evidenceHunter) {
                const evidence = await evidenceHunter.huntEvidence(this.currentDebate);
                this.currentDebate.evidence.push(...evidence);
                for (const evi of evidence) {
                    this.emitEvent({ type: "evidence_added", timestamp: Date.now(), data: evi });
                }
            }
        }
        // Step 5: Bayesian Updater adjusts probabilities
        const bayesianUpdater = this.agents.get("bayesian_updater");
        let probability = this.currentDebate.probabilities.get(this.currentDebate.proposition);
        if (bayesianUpdater && probability) {
            const updatedProb = await bayesianUpdater.updateProbabilities(this.currentDebate);
            this.currentDebate.probabilities.set(this.currentDebate.proposition, updatedProb);
            probability = updatedProb;
        }
        // Step 6: Consensus Detector checks convergence
        const consensusDetector = this.agents.get("consensus_detector");
        let consensus;
        if (consensusDetector) {
            consensus = await consensusDetector.checkConsensus(this.currentDebate);
            this.currentDebate.consensus = consensus;
        }
        // Step 7: Meta-Critic assesses quality (every other round)
        if (this.config.enableMetaCritic && round % 2 === 0) {
            const metaCritic = this.agents.get("meta_critic");
            if (metaCritic) {
                const quality = await metaCritic.assessQuality(this.currentDebate);
                this.currentDebate.quality = quality;
            }
        }
        this.currentDebate.lastUpdate = Date.now();
        const roundResult = {
            round,
            arguments: roundArguments,
            evidence: this.currentDebate.evidence.slice(-10),
            probability: probability,
            consensus,
            quality: this.currentDebate.quality ?? undefined,
            duration: Date.now() - roundStart,
        };
        this.emitEvent({ type: "round_end", timestamp: Date.now(), data: roundResult });
        return roundResult;
    }
    /**
     * Check if debate should continue
     */
    async shouldContinue() {
        if (!this.currentDebate) {
            return false;
        }
        // Check round limit
        if (this.currentDebate.round >= this.currentDebate.maxRounds) {
            this.currentDebate.status = types_js_1.DebateStatus.MAX_ROUNDS_REACHED;
            return false;
        }
        // Check consensus
        if (this.currentDebate.consensus) {
            if (this.currentDebate.consensus.score >= this.config.consensusThreshold) {
                this.currentDebate.status = types_js_1.DebateStatus.CONVERGED;
                return false;
            }
        }
        return true;
    }
    /**
     * Check for consensus without running a full round
     */
    async checkConsensus() {
        if (!this.currentDebate) {
            return false;
        }
        const consensusDetector = this.agents.get("consensus_detector");
        if (!consensusDetector) {
            return false;
        }
        const consensus = await consensusDetector.checkConsensus(this.currentDebate);
        this.currentDebate.consensus = consensus;
        return consensus.score >= this.config.consensusThreshold;
    }
    /**
     * Get current debate state
     */
    getDebateState() {
        return this.currentDebate ? { ...this.currentDebate } : null;
    }
    /**
     * Register an event callback
     */
    onEvent(callback) {
        this.eventCallbacks.push(callback);
    }
    /**
     * Stop the current debate
     */
    stopDebate() {
        if (this.currentDebate) {
            this.currentDebate.status = types_js_1.DebateStatus.TERMINATED;
        }
    }
    // ========================================================================
    // PRIVATE METHODS
    // ========================================================================
    async finalizeDebate() {
        if (!this.currentDebate) {
            throw new types_js_1.DebateError("No debate to finalize", "NO_DEBATE");
        }
        // Final quality assessment
        if (this.config.enableMetaCritic) {
            const metaCritic = this.agents.get("meta_critic");
            if (metaCritic) {
                const quality = await metaCritic.assessQuality(this.currentDebate);
                this.currentDebate.quality = quality;
            }
        }
        // Generate synthesis
        const synthesisAgent = this.agents.get("synthesis");
        if (!synthesisAgent) {
            throw new types_js_1.DebateError("Synthesis agent not initialized", "AGENT_ERROR");
        }
        const synthesis = await synthesisAgent.generateSynthesis(this.currentDebate);
        const result = {
            debateId: this.currentDebate.id,
            proposition: this.currentDebate.proposition,
            truth: synthesis.truth,
            confidence: synthesis.confidence,
            probability: synthesis.probability,
            argumentTrace: this.currentDebate.arguments,
            evidenceSummary: this.currentDebate.evidence,
            qualityScore: synthesis.qualityScore,
            consensusScore: synthesis.consensusScore,
            rounds: this.currentDebate.round,
            duration: Date.now() - this.currentDebate.startTime,
            conclusion: synthesis.conclusion,
            counterpoints: synthesis.counterpoints,
            remainingUncertainties: synthesis.remainingUncertainties,
            recommendations: synthesis.recommendations,
            timestamp: Date.now(),
        };
        this.currentDebate.status = types_js_1.DebateStatus.CONVERGED;
        this.emitEvent({ type: "debate_end", timestamp: Date.now(), data: result });
        return result;
    }
    initializeAgents() {
        const defaultAgentConfig = {
            modelProvider: this.config.llmConfig.provider,
            model: this.config.llmConfig.model,
            temperature: this.config.llmConfig.temperature,
            maxTokens: this.config.llmConfig.maxTokens,
        };
        // Helper function to merge configs with role
        const withRole = (role, config) => ({
            role,
            ...defaultAgentConfig,
            ...config,
        });
        // Initialize all agents with their configs
        this.agents.set("proposition", new proposition_agent_js_1.PropositionAgent(withRole(types_js_1.DebateRole.PROPOSITION, this.config.agents?.proposition)));
        this.agents.set("affirmative", new affirmative_agent_js_1.AffirmativeAgent(withRole(types_js_1.DebateRole.AFFIRMATIVE, this.config.agents?.affirmative)));
        this.agents.set("negative", new negative_agent_js_1.NegativeAgent(withRole(types_js_1.DebateRole.NEGATIVE, this.config.agents?.negative)));
        this.agents.set("devils_advocate", new devils_advocate_js_1.DevilsAdvocateAgent(withRole(types_js_1.DebateRole.DEVILS_ADVOCATE, this.config.agents?.devils_advocate)));
        this.agents.set("steel_man", new steelman_agent_js_1.SteelManAgent(withRole(types_js_1.DebateRole.STEEL_MAN, this.config.agents?.steel_man)));
        this.agents.set("evidence_hunter", new evidence_hunter_js_1.EvidenceHunterAgent(withRole(types_js_1.DebateRole.EVIDENCE_HUNTER, this.config.agents?.evidence_hunter)));
        this.agents.set("bayesian_updater", new bayesian_updater_agent_js_1.BayesianUpdaterAgent(withRole(types_js_1.DebateRole.BAYESIAN_UPDATER, this.config.agents?.bayesian_updater)));
        this.agents.set("consensus_detector", new consensus_detector_agent_js_1.ConsensusDetectorAgent(withRole(types_js_1.DebateRole.CONSENSUS_DETECTOR, this.config.agents?.consensus_detector)));
        this.agents.set("synthesis", new synthesis_agent_js_1.SynthesisAgent(withRole(types_js_1.DebateRole.SYNTHESIS, this.config.agents?.synthesis)));
        this.agents.set("meta_critic", new meta_critic_agent_js_1.MetaCriticAgent(withRole(types_js_1.DebateRole.META_CRITIC, this.config.agents?.meta_critic)));
    }
    normalizeConfig(config) {
        return {
            maxRounds: config.maxRounds ?? 5,
            consensusThreshold: config.consensusThreshold ?? 0.85,
            qualityThreshold: config.qualityThreshold ?? 0.6,
            minArgumentsPerRound: config.minArgumentsPerRound ?? 2,
            enableMetaCritic: config.enableMetaCritic ?? true,
            enableEvidenceHunter: config.enableEvidenceHunter ?? true,
            agents: config.agents ?? {},
            llmConfig: {
                provider: config.llmConfig?.provider ?? process.env.LLM_PROVIDER ?? "anthropic",
                apiKey: config.llmConfig?.apiKey,
                model: config.llmConfig?.model,
                temperature: config.llmConfig?.temperature ?? 0.7,
                maxTokens: config.llmConfig?.maxTokens ?? 4096,
                timeout: config.llmConfig?.timeout ?? 120000,
            },
        };
    }
    extractDomain(topic) {
        const lower = topic.toLowerCase();
        if (lower.includes("politic") || lower.includes("government") || lower.includes("policy")) {
            return "politics";
        }
        if (lower.includes("science") || lower.includes("physics") || lower.includes("biology")) {
            return "science";
        }
        if (lower.includes("ethic") || lower.includes("moral")) {
            return "ethics";
        }
        if (lower.includes("economic") || lower.includes("business")) {
            return "economics";
        }
        if (lower.includes("philosoph")) {
            return "philosophy";
        }
        return "general";
    }
    generateDebateId() {
        return `debate_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    }
    emitEvent(event) {
        for (const callback of this.eventCallbacks) {
            try {
                callback(event);
            }
            catch (error) {
                console.error("Event callback error:", error);
            }
        }
    }
}
exports.DebateOrchestrator = DebateOrchestrator;
// ============================================================================
// FACTORY FUNCTIONS
// ============================================================================
/**
 * Create a new debate orchestrator
 */
function createOrchestrator(config) {
    return new DebateOrchestrator(config);
}
/**
 * Quick function to start a debate
 */
async function orchestrateDebate(topic, config) {
    const orchestrator = new DebateOrchestrator(config);
    return orchestrator.startDebate(topic);
}
//# sourceMappingURL=orchestrator.js.map