/**
 * Agent Tests
 *
 * Tests for individual debate agents
 */

import { describe, it, expect, beforeEach } from "vitest";
import {
  AffirmativeAgent,
  NegativeAgent,
  PropositionAgent,
  DevilsAdvocateAgent,
  SteelManAgent,
  EvidenceHunterAgent,
  BayesianUpdaterAgent,
  ConsensusDetectorAgent,
  SynthesisAgent,
  MetaCriticAgent,
} from "../src/index.js";
import type { DebateState, AgentConfig } from "../src/debate/types.js";

// ============================================================================
// TEST UTILITIES
// ============================================================================

const defaultAgentConfig: AgentConfig = {
  role: "affirmative" as any,
  modelProvider: "anthropic",
  temperature: 0.7,
  maxTokens: 1000,
};

function createMockDebateState(): DebateState {
  return {
    id: "test-debate",
    proposition: "Test proposition",
    round: 1,
    maxRounds: 5,
    status: "in_progress" as any,
    arguments: [],
    evidence: [],
    probabilities: new Map([
      [
        "Test proposition",
        {
          probability: 0.5,
          confidence: 0.5,
          upperBound: 0.7,
          lowerBound: 0.3,
          lastUpdated: Date.now(),
          updateReason: "Initial",
        },
      ],
    ]),
    consensus: null,
    quality: null,
    startTime: Date.now(),
    lastUpdate: Date.now(),
    metadata: {
      topic: "Test",
      domain: "test",
      complexity: 0.5,
      expectedUncertainty: 0.5,
      tags: [],
    },
  };
}

// ============================================================================
// TEST SUITES
// ============================================================================

describe("AffirmativeAgent", () => {
  let agent: AffirmativeAgent;

  beforeEach(() => {
    agent = new AffirmativeAgent(defaultAgentConfig);
  });

  it("should initialize with correct role", () => {
    expect(agent.role).toBe("affirmative");
  });

  it("should have supporting stance", () => {
    expect((agent as any).getStance()).toBe("supporting");
  });

  it("should generate argument prompts correctly", () => {
    const state = createMockDebateState();
    state.arguments.push({
      id: "neg1",
      agentRole: "negative" as any,
      stance: "opposing" as any,
      content: "Counterargument",
      confidence: 0.7,
      round: 1,
      timestamp: Date.now(),
      premises: ["Counter premise"],
      conclusion: "Counter conclusion",
    });

    const prompt = (agent as any).buildArgumentPrompt(state);
    expect(prompt).toBeDefined();
    expect(prompt.length).toBeGreaterThan(0);
  });

  it("should extract premises from argument text", () => {
    const text = `
      PREMISE 1: The first premise
      PREMISE 2: The second premise
      CONCLUSION: Therefore, the conclusion follows
      CONFIDENCE: 0.8
    `;

    const premises = (agent as any).extractPremises(text);
    expect(premises.length).toBeGreaterThan(0);
  });

  it("should extract conclusion from argument text", () => {
    const text = `
      PREMISE: The premise
      CONCLUSION: This is the conclusion
      CONFIDENCE: 0.7
    `;

    const conclusion = (agent as any).extractConclusion(text);
    expect(conclusion).toContain("conclusion");
  });

  it("should extract confidence from argument text", () => {
    const text = "This argument has CONFIDENCE: 0.85 in its conclusion.";

    const confidence = (agent as any).extractConfidence(text);
    expect(confidence).toBeCloseTo(0.85, 1);
  });

  it("should detect logical fallacies", () => {
    const text = "Your argument is wrong because you're a bad person.";

    const fallacies = (agent as any).detectFallacies(text);
    expect(fallacies.length).toBeGreaterThan(0);
    expect(fallacies).toContain("Ad Hominem");
  });
});

describe("NegativeAgent", () => {
  let agent: NegativeAgent;

  beforeEach(() => {
    agent = new NegativeAgent(defaultAgentConfig);
  });

  it("should initialize with correct role", () => {
    expect(agent.role).toBe("negative");
  });

  it("should have opposing stance", () => {
    expect((agent as any).getStance()).toBe("opposing");
  });
});

describe("DevilsAdvocateAgent", () => {
  let agent: DevilsAdvocateAgent;

  beforeEach(() => {
    agent = new DevilsAdvocateAgent(defaultAgentConfig);
  });

  it("should initialize with correct role", () => {
    expect(agent.role).toBe("devils_advocate");
  });

  it("should have qualified stance", () => {
    expect((agent as any).getStance()).toBe("qualified");
  });
});

describe("SteelManAgent", () => {
  let agent: SteelManAgent;

  beforeEach(() => {
    agent = new SteelManAgent(defaultAgentConfig);
  });

  it("should initialize with correct role", () => {
    expect(agent.role).toBe("steel_man");
  });

  it("should have neutral stance", () => {
    expect((agent as any).getStance()).toBe("neutral");
  });
});

describe("PropositionAgent", () => {
  let agent: PropositionAgent;

  beforeEach(() => {
    agent = new PropositionAgent(defaultAgentConfig);
  });

  it("should initialize with correct role", () => {
    expect(agent.role).toBe("proposition");
  });

  it("should parse proposition response correctly", () => {
    const response = `
      PROPOSITION: Water boils at 100°C

      CONTEXT: This is a well-known scientific fact.

      INITIAL_PROBABILITY: 0.95

      DIMENSIONS:
      - Factual accuracy
      - Scientific consensus
    `;

    const parsed = (agent as any).parseProposition(response);

    expect(parsed.proposition).toContain("100");
    expect(parsed.initialProbability).toBeCloseTo(0.95, 1);
    expect(parsed.dimensions.length).toBeGreaterThan(0);
  });
});

describe("EvidenceHunterAgent", () => {
  let agent: EvidenceHunterAgent;

  beforeEach(() => {
    agent = new EvidenceHunterAgent(defaultAgentConfig);
  });

  it("should initialize with correct role", () => {
    expect(agent.role).toBe("evidence_hunter");
  });

  it("should parse evidence from response", () => {
    const response = `
      EVIDENCE: Studies show that X causes Y

      SOURCE: Nature Journal

      RELIABILITY: 0.95

      RELEVANCE: 0.9

      QUALITY: high

      SUPPORTS: affirmative

      TYPE: factual
    `;

    const state = createMockDebateState();
    const evidence = (agent as any).parseEvidence(response, state);

    expect(evidence.length).toBeGreaterThan(0);
    expect(evidence[0].quality).toBe("high");
    expect(evidence[0].sourceReliability).toBeCloseTo(0.95, 1);
  });

  it("should parse evidence types correctly", () => {
    const agent = new EvidenceHunterAgent(defaultAgentConfig);

    expect((agent as any).parseEvidenceType("statistical")).toBe("statistical");
    expect((agent as any).parseEvidenceType("expert_testimony")).toBe("expert_testimony");
    expect((agent as any).parseEvidenceType("unknown")).toBe("factual"); // default
  });

  it("should parse evidence quality correctly", () => {
    const agent = new EvidenceHunterAgent(defaultAgentConfig);

    expect((agent as any).parseEvidenceQuality("high")).toBe("high");
    expect((agent as any).parseEvidenceQuality("very low")).toBe("low");
    expect((agent as any).parseEvidenceQuality("speculative")).toBe("speculative");
    expect((agent as any).parseEvidenceQuality("medium")).toBe("medium");
  });
});

describe("BayesianUpdaterAgent", () => {
  let agent: BayesianUpdaterAgent;

  beforeEach(() => {
    agent = new BayesianUpdaterAgent(defaultAgentConfig);
  });

  it("should initialize with correct role", () => {
    expect(agent.role).toBe("bayesian_updater");
  });

  it("should parse probability update from response", () => {
    const response = `
      NEW_PROBABILITY: 0.75

      CONFIDENCE: 0.7

      LOWER_BOUND: 0.65

      UPPER_BOUND: 0.85

      UPDATE_REASON: Strong supporting evidence found
    `;

    const state = createMockDebateState();
    const parsed = (agent as any).parseProbabilityUpdate(response, state);

    expect(parsed.probability).toBeCloseTo(0.75, 1);
    expect(parsed.confidence).toBeCloseTo(0.7, 1);
    expect(parsed.lowerBound).toBeCloseTo(0.65, 1);
    expect(parsed.upperBound).toBeCloseTo(0.85, 1);
  });

  it("should track probability history", () => {
    const state = createMockDebateState();

    // Simulate some updates
    const history = agent.getProbabilityHistory();
    expect(Array.isArray(history)).toBe(true);
  });

  it("should calculate convergence score", () => {
    const score = (agent as any).getConvergenceScore();

    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(1);
  });
});

describe("ConsensusDetectorAgent", () => {
  let agent: ConsensusDetectorAgent;

  beforeEach(() => {
    agent = new ConsensusDetectorAgent(defaultAgentConfig);
  });

  it("should initialize with correct role", () => {
    expect(agent.role).toBe("consensus_detector");
  });

  it("should parse consensus from response", () => {
    const response = `
      CONSENSUS_SCORE: 0.85

      CONVERGENCE: 0.8

      STABILITY: 0.9

      AGREEMENT_RATIO: 0.95

      ANALYSIS: Strong consensus detected
    `;

    const state = createMockDebateState();
    const parsed = (agent as any).parseConsensus(response, state);

    expect(parsed.score).toBeCloseTo(0.85, 1);
    expect(parsed.convergence).toBeCloseTo(0.8, 1);
    expect(parsed.stability).toBeCloseTo(0.9, 1);
    expect(parsed.agreementRatio).toBeCloseTo(0.95, 1);
  });

  it("should calculate text similarity", () => {
    const text1 = "The quick brown fox jumps over the lazy dog";
    const text2 = "The quick brown dog jumps over the lazy fox";

    const similarity = (agent as any).calculateSimilarity(text1, text2);

    expect(similarity).toBeGreaterThan(0.5); // Should be similar
    expect(similarity).toBeLessThanOrEqual(1);
  });
});

describe("SynthesisAgent", () => {
  let agent: SynthesisAgent;

  beforeEach(() => {
    agent = new SynthesisAgent(defaultAgentConfig);
  });

  it("should initialize with correct role", () => {
    expect(agent.role).toBe("synthesis");
  });

  it("should parse synthesis from response", () => {
    const response = `
      TRUTH: The proposition is partially true with some caveats.

      CONFIDENCE: 0.7

      KEY_INSIGHTS:
      - The core premise holds under most conditions
      - Edge cases require further examination

      CONCLUSION: The proposition is supported by strong evidence but has limitations.

      COUNTERPOINTS:
      - Alternative explanations exist for some observations

      UNCERTAINTIES:
      - Long-term effects remain uncertain

      RECOMMENDATIONS:
      - Continue monitoring the situation
      - Conduct additional research on edge cases
    `;

    const state = createMockDebateState();
    const parsed = (agent as any).parseSynthesis(response, state);

    expect(parsed.truth).toContain("partially");
    expect(parsed.confidence).toBeCloseTo(0.7, 1);
    expect(parsed.counterpoints.length).toBeGreaterThan(0);
    expect(parsed.remainingUncertainties.length).toBeGreaterThan(0);
    expect(parsed.recommendations.length).toBeGreaterThan(0);
  });

  it("should extract list items correctly", () => {
    const text = `
      KEY_INSIGHTS:
      - First insight
      - Second insight
      * Third insight
      CONCLUSION: The end
    `;

    const items = (agent as any).extractListItems(text, "KEY_INSIGHTS", "CONCLUSION");

    expect(items.length).toBe(3);
  });
});

describe("MetaCriticAgent", () => {
  let agent: MetaCriticAgent;

  beforeEach(() => {
    agent = new MetaCriticAgent(defaultAgentConfig);
  });

  it("should initialize with correct role", () => {
    expect(agent.role).toBe("meta_critic");
  });

  it("should parse quality assessment from response", () => {
    const response = `
      OVERALL: 0.8

      ARGUMENT_QUALITY: 0.75

      EVIDENCE_QUALITY: 0.85

      REASONING_DEPTH: 0.7

      BIAS_SCORE: 0.2

      ANALYSIS: Good quality debate with minimal bias
    `;

    const state = createMockDebateState();
    const parsed = (agent as any).parseQualityAssessment(response, state);

    expect(parsed.overall).toBeCloseTo(0.8, 1);
    expect(parsed.argumentQuality).toBeCloseTo(0.75, 1);
    expect(parsed.evidenceQuality).toBeCloseTo(0.85, 1);
    expect(parsed.reasoningDepth).toBeCloseTo(0.7, 1);
    expect(parsed.biasScore).toBeCloseTo(0.2, 1);
  });
});

// ============================================================================
// FALLACY DETECTION TESTS
// ============================================================================

describe("Fallacy Detection", () => {
  const agent = new AffirmativeAgent(defaultAgentConfig);

  it("should detect ad hominem fallacies", () => {
    const text = "Your argument is invalid because you're not an expert.";
    const fallacies = (agent as any).detectFallacies(text);
    expect(fallacies).toContain("Ad Hominem");
  });

  it("should detect straw man fallacies", () => {
    const text = "You're misrepresenting my position to attack it easily.";
    const fallacies = (agent as any).detectFallacies(text);
    expect(fallacies.length).toBeGreaterThan(0);
  });

  it("should detect false dichotomy", () => {
    const text = "Either you're with us or against us. There's no middle ground.";
    const fallacies = (agent as any).detectFallacies(text);
    expect(fallacies).toContain("False Dichotomy");
  });

  it("should detect appeal to authority", () => {
    const text = "The expert said so, therefore it must be true.";
    const fallacies = (agent as any).detectFallacies(text);
    expect(fallacies).toContain("Appeal to Authority");
  });
});

// ============================================================================
// CONFIDENCE EXTRACTION TESTS
// ============================================================================

describe("Confidence Extraction", () => {
  const agent = new AffirmativeAgent(defaultAgentConfig);

  it("should extract explicit confidence values", () => {
    expect((agent as any).extractConfidence("Confidence: 0.85")).toBeCloseTo(0.85, 1);
    expect((agent as any).extractConfidence("85% confident")).toBeCloseTo(0.85, 1);
  });

  it("should infer confidence from language", () => {
    const certainText = "This is certainly true and definitely proves the point.";
    const uncertainText = "This might possibly be true, perhaps.";

    const certainScore = (agent as any).extractConfidence(certainText);
    const uncertainScore = (agent as any).extractConfidence(uncertainText);

    expect(certainScore).toBeGreaterThan(uncertainScore);
  });

  it("should normalize percentages to 0-1 range", () => {
    expect((agent as any).extractConfidence("95% confident")).toBeCloseTo(0.95, 1);
    expect((agent as any).extractConfidence("50% confident")).toBeCloseTo(0.5, 1);
  });
});
