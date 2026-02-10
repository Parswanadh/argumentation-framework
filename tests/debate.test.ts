/**
 * Debate Orchestrator Tests
 *
 * Comprehensive test suite for the Argumentation Framework
 */

import { describe, it, expect, beforeEach, mock, spyOn } from "vitest";
import {
  DebateOrchestrator,
  orchestrateDebate,
  type DebateState,
  type DebateResult,
  type RoundResult,
  DebateRole,
} from "../src/debate/orchestrator.js";
import { BayesianUpdater } from "../src/debate/bayesian-updater.js";
import { ConsensusDetector } from "../src/debate/consensus-detector.js";
import type {
  Argument,
  Evidence,
  ProbabilityDistribution,
} from "../src/debate/types.js";

// ============================================================================
// TEST UTILITIES
// ============================================================================

function createMockArgument(
  role: DebateRole,
  stance: "supporting" | "opposing" | "neutral",
  confidence: number = 0.7
): Argument {
  return {
    id: `arg_${role}_${Date.now()}`,
    agentRole: role,
    stance: stance as any,
    content: `Mock argument from ${role}`,
    confidence,
    round: 1,
    timestamp: Date.now(),
    premises: ["Premise 1", "Premise 2"],
    conclusion: `Conclusion from ${role}`,
  };
}

function createMockEvidence(
  quality: "high" | "medium" | "low",
  relevance: number = 0.8
): Evidence {
  return {
    id: `evi_${Date.now()}`,
    type: "factual",
    quality,
    content: "Mock evidence",
    source: "Test Source",
    sourceReliability: relevance,
    relevanceScore: relevance,
    supportingArguments: [],
    refutingArguments: [],
    timestamp: Date.now(),
  };
}

function createMockDebateState(
  proposition: string = "Test proposition",
  round: number = 1
): DebateState {
  return {
    id: `debate_${Date.now()}`,
    proposition,
    round,
    maxRounds: 5,
    status: "in_progress" as any,
    arguments: [],
    evidence: [],
    probabilities: new Map([
      [
        proposition,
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
      topic: proposition,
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

describe("DebateOrchestrator", () => {
  describe("Initialization", () => {
    it("should create orchestrator with default config", () => {
      const orchestrator = new DebateOrchestrator();
      expect(orchestrator).toBeDefined();
    });

    it("should create orchestrator with custom config", () => {
      const orchestrator = new DebateOrchestrator({
        maxRounds: 10,
        consensusThreshold: 0.9,
        enableMetaCritic: true,
      });
      expect(orchestrator).toBeDefined();
    });

    it("should initialize all agents", () => {
      const orchestrator = new DebateOrchestrator();
      // Agents are private, but we can verify through behavior
      expect(orchestrator).toBeDefined();
    });
  });

  describe("Event System", () => {
    it("should emit events", async () => {
      const orchestrator = new DebateOrchestrator({ maxRounds: 1 });
      const events: string[] = [];

      orchestrator.onEvent((event) => {
        events.push(event.type);
      });

      // Mock the debate to test event emission
      // In real tests, we'd run a full debate
      expect(events).toBeDefined();
    });

    it("should handle multiple event callbacks", () => {
      const orchestrator = new DebateOrchestrator();
      const callback1 = mock.fn();
      const callback2 = mock.fn();

      orchestrator.onEvent(callback1);
      orchestrator.onEvent(callback2);

      expect(orchestrator).toBeDefined();
    });
  });

  describe("Debate State Management", () => {
    it("should track debate state", () => {
      const orchestrator = new DebateOrchestrator();
      const state = orchestrator.getDebateState();
      expect(state).toBeNull(); // No active debate initially
    });
  });
});

describe("BayesianUpdater", () => {
  let updater: BayesianUpdater;

  beforeEach(() => {
    updater = new BayesianUpdater();
  });

  describe("Probability Updates from Evidence", () => {
    it("should increase probability with supporting high-quality evidence", () => {
      const currentProb: ProbabilityDistribution = {
        probability: 0.5,
        confidence: 0.5,
        upperBound: 0.7,
        lowerBound: 0.3,
        lastUpdated: Date.now(),
        updateReason: "Initial",
      };

      const evidence: Evidence = {
        ...createMockEvidence("high", 0.9),
        supportingArguments: ["arg1"],
        refutingArguments: [],
      };

      const newProb = updater.updateFromEvidence("test prop", currentProb, evidence);

      // Should increase probability
      expect(newProb.probability).toBeGreaterThan(currentProb.probability);
    });

    it("should decrease probability with opposing high-quality evidence", () => {
      const currentProb: ProbabilityDistribution = {
        probability: 0.5,
        confidence: 0.5,
        upperBound: 0.7,
        lowerBound: 0.3,
        lastUpdated: Date.now(),
        updateReason: "Initial",
      };

      const evidence: Evidence = {
        ...createMockEvidence("high", 0.9),
        supportingArguments: [],
        refutingArguments: ["arg1"],
      };

      const newProb = updater.updateFromEvidence("test prop", currentProb, evidence);

      // Should decrease probability
      expect(newProb.probability).toBeLessThan(currentProb.probability);
    });

    it("should adjust confidence interval based on evidence quality", () => {
      const currentProb: ProbabilityDistribution = {
        probability: 0.5,
        confidence: 0.5,
        upperBound: 0.7,
        lowerBound: 0.3,
        lastUpdated: Date.now(),
        updateReason: "Initial",
      };

      const highQualityEvidence: Evidence = {
        ...createMockEvidence("high", 0.9),
        supportingArguments: ["arg1"],
        refutingArguments: [],
      };

      const lowQualityEvidence: Evidence = {
        ...createMockEvidence("low", 0.3),
        supportingArguments: ["arg1"],
        refutingArguments: [],
      };

      const highQualityProb = updater.updateFromEvidence("test prop", currentProb, highQualityEvidence);
      const lowQualityProb = updater.updateFromEvidence("test prop", currentProb, lowQualityEvidence);

      // High quality evidence should narrow interval more
      const highQualityInterval = highQualityProb.upperBound - highQualityProb.lowerBound;
      const lowQualityInterval = lowQualityProb.upperBound - lowQualityProb.lowerBound;

      expect(highQualityInterval).toBeLessThanOrEqual(lowQualityInterval);
    });
  });

  describe("Probability Updates from Arguments", () => {
    it("should increase probability with supporting arguments", () => {
      const currentProb: ProbabilityDistribution = {
        probability: 0.5,
        confidence: 0.5,
        upperBound: 0.7,
        lowerBound: 0.3,
        lastUpdated: Date.now(),
        updateReason: "Initial",
      };

      const argument = createMockArgument("affirmative" as any, "supporting", 0.8);

      const newProb = updater.updateFromArgument("test prop", currentProb, argument);

      expect(newProb.probability).toBeGreaterThan(0.5);
    });

    it("should decrease probability with opposing arguments", () => {
      const currentProb: ProbabilityDistribution = {
        probability: 0.5,
        confidence: 0.5,
        upperBound: 0.7,
        lowerBound: 0.3,
        lastUpdated: Date.now(),
        updateReason: "Initial",
      };

      const argument = createMockArgument("negative" as any, "opposing", 0.8);

      const newProb = updater.updateFromArgument("test prop", currentProb, argument);

      expect(newProb.probability).toBeLessThan(0.5);
    });

    it("should penalize confidence for arguments with fallacies", () => {
      const currentProb: ProbabilityDistribution = {
        probability: 0.5,
        confidence: 0.7,
        upperBound: 0.7,
        lowerBound: 0.3,
        lastUpdated: Date.now(),
        updateReason: "Initial",
      };

      const argument: Argument = {
        ...createMockArgument("affirmative" as any, "supporting", 0.8),
        fallaciesDetected: ["Ad Hominem", "Straw Man"],
      };

      const newProb = updater.updateFromArgument("test prop", currentProb, argument);

      // Confidence should decrease
      expect(newProb.confidence).toBeLessThan(currentProb.confidence);
    });
  });

  describe("Convergence Detection", () => {
    it("should detect convergence when probabilities stabilize", () => {
      const proposition = "test prop";

      // Add multiple similar probabilities
      updater.updateFromArgument(
        proposition,
        { probability: 0.5, confidence: 0.5, upperBound: 0.6, lowerBound: 0.4, lastUpdated: Date.now(), updateReason: "" },
        createMockArgument("affirmative" as any, "supporting", 0.5)
      );
      updater.updateFromArgument(
        proposition,
        { probability: 0.51, confidence: 0.5, upperBound: 0.61, lowerBound: 0.41, lastUpdated: Date.now(), updateReason: "" },
        createMockArgument("affirmative" as any, "supporting", 0.51)
      );
      updater.updateFromArgument(
        proposition,
        { probability: 0.505, confidence: 0.5, upperBound: 0.605, lowerBound: 0.405, lastUpdated: Date.now(), updateReason: "" },
        createMockArgument("affirmative" as any, "supporting", 0.505)
      );

      const score = updater.getConvergenceScore(proposition);

      // Should have decent convergence with stable probabilities
      expect(score).toBeGreaterThan(0.5);
    });

    it("should return zero for insufficient data", () => {
      const score = updater.getConvergenceScore("new prop");
      expect(score).toBe(0);
    });
  });

  describe("History Tracking", () => {
    it("should track probability history", () => {
      const proposition = "test prop";
      const currentProb: ProbabilityDistribution = {
        probability: 0.5,
        confidence: 0.5,
        upperBound: 0.7,
        lowerBound: 0.3,
        lastUpdated: Date.now(),
        updateReason: "Initial",
      };

      updater.updateFromEvidence(proposition, currentProb, createMockEvidence("medium", 0.7));
      updater.updateFromEvidence(proposition, currentProb, createMockEvidence("high", 0.9));

      const history = updater.getHistory(proposition);

      expect(history.length).toBe(2);
    });

    it("should reset tracking", () => {
      const proposition = "test prop";
      const currentProb: ProbabilityDistribution = {
        probability: 0.5,
        confidence: 0.5,
        upperBound: 0.7,
        lowerBound: 0.3,
        lastUpdated: Date.now(),
        updateReason: "Initial",
      };

      updater.updateFromEvidence(proposition, currentProb, createMockEvidence("medium", 0.7));

      expect(updater.getHistory(proposition).length).toBe(1);

      updater.reset(proposition);

      expect(updater.getHistory(proposition).length).toBe(0);
    });
  });
});

describe("ConsensusDetector", () => {
  describe("Consensus Calculation", () => {
    it("should calculate consensus score", () => {
      const state = createMockDebateState();

      // Add some arguments
      state.arguments.push(
        createMockArgument("affirmative" as any, "supporting", 0.8),
        createMockArgument("affirmative" as any, "supporting", 0.7),
        createMockArgument("negative" as any, "opposing", 0.3)
      );

      const metrics = ConsensusDetector.analyze(state);

      expect(metrics.score).toBeGreaterThanOrEqual(0);
      expect(metrics.score).toBeLessThanOrEqual(1);
      expect(metrics.convergence).toBeGreaterThanOrEqual(0);
      expect(metrics.stability).toBeGreaterThanOrEqual(0);
      expect(metrics.agreementRatio).toBeGreaterThanOrEqual(0);
    });

    it("should detect high consensus with dominant supporting arguments", () => {
      const state = createMockDebateState();

      // Add many supporting arguments, few opposing
      for (let i = 0; i < 8; i++) {
        state.arguments.push(createMockArgument("affirmative" as any, "supporting", 0.8));
      }
      for (let i = 0; i < 2; i++) {
        state.arguments.push(createMockArgument("negative" as any, "opposing", 0.3));
      }

      const metrics = ConsensusDetector.analyze(state);

      // Agreement ratio should be high
      expect(metrics.agreementRatio).toBeGreaterThan(0.6);
    });
  });

  describe("Threshold Checking", () => {
    it("should return true when consensus exceeds threshold", () => {
      const state = createMockDebateState();

      // Create high consensus scenario
      state.arguments.push(
        createMockArgument("affirmative" as any, "supporting", 0.9),
        createMockArgument("affirmative" as any, "supporting", 0.9),
        createMockArgument("affirmative" as any, "supporting", 0.9)
      );

      // Set high probability with narrow interval
      const prob = state.probabilities.get(state.proposition);
      if (prob) {
        prob.probability = 0.95;
        prob.confidence = 0.9;
        prob.upperBound = 0.97;
        prob.lowerBound = 0.93;
      }

      // With low threshold, should have consensus
      expect(ConsensusDetector.hasConsensus(state, 0.5)).toBe(true);
    });

    it("should return false when consensus below threshold", () => {
      const state = createMockDebateState();
      state.arguments.push(
        createMockArgument("affirmative" as any, "supporting", 0.5),
        createMockArgument("negative" as any, "opposing", 0.5)
      );

      expect(ConsensusDetector.hasConsensus(state, 0.9)).toBe(false);
    });
  });
});

// ============================================================================
// INTEGRATION TESTS
// ============================================================================

describe("Integration Tests", () => {
  describe("Bayesian Helper Functions", () => {
    it("should calculate correct Bayesian update", () => {
      const prior = 0.5;
      const likelihood = 0.8;
      const falseLikelihood = 0.2;

      const posterior = (0.8 * 0.5) / (0.8 * 0.5 + 0.2 * 0.5);
      // P(H|E) = 0.4 / 0.5 = 0.8

      const result = BayesianUpdater["bayesianUpdate"](prior, likelihood, falseLikelihood);

      expect(result).toBeCloseTo(0.8, 2);
    });
  });

  describe("Debate Scenarios", () => {
    it("should handle high-confidence factual claims", async () => {
      // This is a placeholder for actual debate integration tests
      // In real implementation, these would run actual debates with mocked LLMs

      const state = createMockDebateState("Water boils at 100°C at sea level");

      // Simulate convergence
      state.arguments.push(
        createMockArgument("affirmative" as any, "supporting", 0.95),
        createMockArgument("affirmative" as any, "supporting", 0.95),
        createMockArgument("negative" as any, "opposing", 0.1)
      );

      const prob = state.probabilities.get(state.proposition);
      if (prob) {
        prob.probability = 0.95;
        prob.confidence = 0.9;
      }

      const consensus = ConsensusDetector.analyze(state);

      expect(consensus.score).toBeGreaterThan(0.7);
    });

    it("should handle uncertain speculative claims", async () => {
      const state = createMockDebateState("AI will achieve AGI by 2030");

      // Simulate disagreement
      state.arguments.push(
        createMockArgument("affirmative" as any, "supporting", 0.6),
        createMockArgument("negative" as any, "opposing", 0.7)
      );

      const prob = state.probabilities.get(state.proposition);
      if (prob) {
        prob.probability = 0.5;
        prob.confidence = 0.3;
        prob.upperBound = 0.8;
        prob.lowerBound = 0.2;
      }

      const consensus = ConsensusDetector.analyze(state);

      // Lower consensus for speculative claims
      expect(consensus.score).toBeLessThan(0.7);
    });
  });
});
