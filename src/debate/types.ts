/**
 * Core type definitions for the Argumentation Framework
 *
 * Truth emerges from structured conflict, not consensus.
 */

// ============================================================================
// ENUMS
// ============================================================================

/**
 * The role an agent plays in the debate
 */
export enum DebateRole {
  PROPOSITION = "proposition",
  AFFIRMATIVE = "affirmative",
  NEGATIVE = "negative",
  DEVILS_ADVOCATE = "devils_advocate",
  STEEL_MAN = "steel_man",
  EVIDENCE_HUNTER = "evidence_hunter",
  BAYESIAN_UPDATER = "bayesian_updater",
  SYNTHESIS = "synthesis",
  CONSENSUS_DETECTOR = "consensus_detector",
  META_CRITIC = "meta_critic",
}

/**
 * The stance an argument takes relative to the proposition
 */
export enum ArgumentStance {
  SUPPORTING = "supporting",
  OPPOSING = "opposing",
  NEUTRAL = "neutral",
  QUALIFIED = "qualified",
}

/**
 * The type of evidence provided
 */
export enum EvidenceType {
  FACTUAL = "factual",
  STATISTICAL = "statistical",
  EXPERT_TESTIMONY = "expert_testimony",
  HISTORICAL = "historical",
  ANALOGICAL = "analogical",
  THEORETICAL = "theoretical",
}

/**
 * Quality of evidence
 */
export enum EvidenceQuality {
  HIGH = "high",
  MEDIUM = "medium",
  LOW = "low",
  SPECULATIVE = "speculative",
}

// ============================================================================
// CORE INTERFACES
// ============================================================================

/**
 * A single argument in the debate
 */
export interface Argument {
  id: string;
  agentRole: DebateRole;
  stance: ArgumentStance;
  content: string;
  confidence: number; // 0-1
  round: number;
  timestamp: number;
  premises: string[];
  conclusion: string;
  referencedArgumentIds?: string[];
  fallaciesDetected?: string[];
}

/**
 * Evidence provided to support or refute arguments
 */
export interface Evidence {
  id: string;
  type: EvidenceType;
  quality: EvidenceQuality;
  content: string;
  source: string;
  sourceReliability: number; // 0-1
  relevanceScore: number; // 0-1
  supportingArguments: string[]; // argument IDs
  refutingArguments: string[]; // argument IDs
  timestamp: number;
}

/**
 * Probability distribution for proposition truth
 */
export interface ProbabilityDistribution {
  probability: number; // 0-1
  confidence: number; // 0-1, how certain we are of this probability
  upperBound: number;
  lowerBound: number;
  lastUpdated: number;
  updateReason: string;
}

/**
 * Mapping of claims to their probabilities
 */
export type ProbabilityMap = Map<string, ProbabilityDistribution>;

/**
 * Consensus metrics
 */
export interface ConsensusMetrics {
  score: number; // 0-1
  convergence: number; // rate of convergence
  stability: number; // how stable the consensus is
  agreementRatio: number; // ratio of agreeing to disagreeing agents
  lastCalculated: number;
}

/**
 * Debate quality assessment
 */
export interface QualityMetrics {
  overall: number; // 0-1
  argumentQuality: number; // strength and validity of arguments
  evidenceQuality: number; // quality and relevance of evidence
  reasoningDepth: number; // depth of reasoning
  fallacyCount: number;
  biasScore: number; // 0-1, lower is better
  lastCalculated: number;
}

/**
 * Current state of the debate
 */
export interface DebateState {
  id: string;
  proposition: string;
  round: number;
  maxRounds: number;
  status: DebateStatus;
  arguments: Argument[];
  evidence: Evidence[];
  probabilities: ProbabilityMap;
  consensus: ConsensusMetrics | null;
  quality: QualityMetrics | null;
  startTime: number;
  lastUpdate: number;
  metadata: DebateMetadata;
}

/**
 * Debate status
 */
export enum DebateStatus {
  INITIALIZING = "initializing",
  IN_PROGRESS = "in_progress",
  AWAITING_CONSENSUS = "awaiting_consensus",
  CONVERGED = "converged",
  MAX_ROUNDS_REACHED = "max_rounds_reached",
  TERMINATED = "terminated",
}

/**
 * Metadata about the debate
 */
export interface DebateMetadata {
  topic: string;
  domain: string;
  complexity: number; // 0-1
  expectedUncertainty: number; // 0-1
  tags: string[];
}

/**
 * Final result of the debate
 */
export interface DebateResult {
  debateId: string;
  proposition: string;
  truth: string;
  confidence: number; // 0-1
  probability: number; // 0-1
  argumentTrace: Argument[];
  evidenceSummary: Evidence[];
  qualityScore: number;
  consensusScore: number;
  rounds: number;
  duration: number; // ms
  conclusion: string;
  counterpoints: string[];
  remainingUncertainties: string[];
  recommendations: string[];
  timestamp: number;
}

// ============================================================================
// AGENT INTERFACES
// ============================================================================

/**
 * Configuration for creating a debate agent
 */
export interface AgentConfig {
  role: DebateRole;
  modelProvider: "anthropic" | "openai";
  model?: string;
  temperature?: number;
  maxTokens?: number;
  systemPrompt?: string;
}

/**
 * Interface that all debate agents must implement
 */
export interface DebateAgent {
  readonly role: DebateRole;
  readonly config: AgentConfig;

  /**
   * Generate an argument based on current debate state
   */
  generateArgument(state: DebateState, context?: string): Promise<Argument>;

  /**
   * Respond to a specific argument
   */
  respondTo(argument: Argument, state: DebateState): Promise<Argument>;

  /**
   * Evaluate the quality of an argument
   */
  evaluateArgument(argument: Argument, state: DebateState): Promise<number>;

  /**
   * Get agent's current confidence in the proposition
   */
  getConfidence(state: DebateState): number;
}

// ============================================================================
// ORCHESTRATOR INTERFACES
// ============================================================================

/**
 * Configuration for the debate orchestrator
 */
export interface OrchestratorConfig {
  maxRounds?: number;
  consensusThreshold?: number; // 0-1
  qualityThreshold?: number; // 0-1
  minArgumentsPerRound?: number;
  enableMetaCritic?: boolean;
  enableEvidenceHunter?: boolean;
  agents?: Partial<Record<DebateRole, AgentConfig>>;
  llmConfig?: LLMConfig;
}

/**
 * LLM configuration
 */
export interface LLMConfig {
  provider: "anthropic" | "openai";
  apiKey?: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
  timeout?: number;
}

/**
 * Result of a single debate round
 */
export interface RoundResult {
  round: number;
  arguments: Argument[];
  evidence: Evidence[];
  probability: ProbabilityDistribution;
  consensus?: ConsensusMetrics;
  quality?: QualityMetrics;
  duration: number;
}

/**
 * Event emitted during debate
 */
export interface DebateEvent {
  type: "round_start" | "round_end" | "argument_added" | "evidence_added" | "consensus_reached" | "debate_end";
  timestamp: number;
  data: unknown;
}

// ============================================================================
// ERROR TYPES
// ============================================================================

/**
 * Base error for debate-related issues
 */
export class DebateError extends Error {
  constructor(message: string, public code: string) {
    super(message);
    this.name = "DebateError";
  }
}

/**
 * Error when consensus cannot be reached
 */
export class ConsensusError extends DebateError {
  constructor(message: string) {
    super(message, "CONSENSUS_ERROR");
    this.name = "ConsensusError";
  }
}

/**
 * Error when agent fails to generate response
 */
export class AgentError extends DebateError {
  constructor(message: string, public role: DebateRole) {
    super(message, "AGENT_ERROR");
    this.name = "AgentError";
  }
}

/**
 * Error when LLM API call fails
 */
export class LLMError extends DebateError {
  constructor(message: string, public provider: string) {
    super(message, "LLM_ERROR");
    this.name = "LLMError";
  }
}
