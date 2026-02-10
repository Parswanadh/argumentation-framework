/**
 * Complex Debate Example
 *
 * Demonstrates advanced features of the Argumentation Framework
 * including custom agent configurations and detailed analysis
 */

import {
  DebateOrchestrator,
  type OrchestratorConfig,
  type DebateResult,
  type RoundResult,
  DebateRole,
} from "../src/index.js";

// ============================================================================
// CUSTOM CONFIGURATIONS
// ============================================================================

/**
 * Configuration for a high-quality scientific debate
 */
const scientificDebateConfig: Partial<OrchestratorConfig> = {
  maxRounds: 5,
  consensusThreshold: 0.9,
  qualityThreshold: 0.7,
  enableMetaCritic: true,
  enableEvidenceHunter: true,
  llmConfig: {
    provider: "anthropic",
    model: "claude-3-5-sonnet-20241022",
    temperature: 0.5, // Lower temperature for more focused reasoning
    maxTokens: 4096,
  },
  agents: {
    affirmative: {
      modelProvider: "anthropic",
      temperature: 0.6,
    },
    negative: {
      modelProvider: "anthropic",
      temperature: 0.7, // Slightly higher for creative counterarguments
    },
    evidence_hunter: {
      modelProvider: "anthropic",
      temperature: 0.3, // Low temperature for factual accuracy
    },
    synthesis: {
      modelProvider: "anthropic",
      temperature: 0.5,
    },
  },
};

/**
 * Configuration for a philosophical/ethical debate
 */
const philosophicalDebateConfig: Partial<OrchestratorConfig> = {
  maxRounds: 6,
  consensusThreshold: 0.75, // Lower threshold for philosophical topics
  qualityThreshold: 0.65,
  enableMetaCritic: true,
  enableEvidenceHunter: true,
  llmConfig: {
    provider: "anthropic",
    temperature: 0.8, // Higher temperature for nuanced reasoning
    maxTokens: 4096,
  },
};

// ============================================================================
// COMPLEX DEBATE EXAMPLES
// ============================================================================

/**
 * Scientific debate with detailed round-by-round analysis
 */
async function scientificDebate() {
  console.log("=== SCIENTIFIC DEBATE ===\n");
  console.log("Topic: The effectiveness of mRNA vaccines in preventing severe COVID-19 outcomes\n");

  const orchestrator = new DebateOrchestrator(scientificDebateConfig);

  // Track rounds for analysis
  const rounds: RoundResult[] = [];

  orchestrator.onEvent((event) => {
    if (event.type === "round_end") {
      rounds.push(event.data as RoundResult);
    }
  });

  const result = await orchestrator.startDebate(
    "mRNA vaccines significantly reduce severe COVID-19 outcomes across all age groups"
  );

  // Print detailed analysis
  console.log("\n=== ROUND-BY-ROUND ANALYSIS ===\n");
  for (const round of rounds) {
    console.log(`--- Round ${round.round} ---`);
    console.log(`Arguments: ${round.arguments.length}`);
    console.log(`Evidence: ${round.evidence.length}`);
    console.log(`Probability: ${(round.probability.probability * 100).toFixed(1)}%`);
    console.log(`Confidence Interval: [${(round.probability.lowerBound * 100).toFixed(1)}%, ${(round.probability.upperBound * 100).toFixed(1)}%]`);
    if (round.consensus) {
      console.log(`Consensus: ${(round.consensus.score * 100).toFixed(1)}%`);
    }
    if (round.quality) {
      console.log(`Quality: ${(round.quality.overall * 100).toFixed(1)}%`);
    }
    console.log(`Duration: ${(round.duration / 1000).toFixed(1)}s\n`);
  }

  // Print final result
  printDetailedResult(result);

  return { result, rounds };
}

/**
 * Philosophical debate exploring nuanced positions
 */
async function philosophicalDebate() {
  console.log("\n=== PHILOSOPHICAL DEBATE ===\n");
  console.log("Topic: The ethical implications of artificial general intelligence\n");

  const orchestrator = new DebateOrchestrator(philosophicalDebateConfig);

  const result = await orchestrator.startDebate(
    "The development of artificial general intelligence should be paused until safety concerns are addressed"
  );

  console.log("\n=== PHILOSOPHICAL ANALYSIS ===\n");

  // Philosophical debates often have lower consensus but higher insight value
  console.log(`Consensus Score: ${(result.consensusScore * 100).toFixed(1)}%`);
  console.log(`(Lower consensus expected for philosophical topics)\n`);

  console.log("--- Key Counterpoints ---");
  for (const counterpoint of result.counterpoints) {
    console.log(`• ${counterpoint}`);
  }

  console.log("\n--- Remaining Uncertainties ---");
  for (const uncertainty of result.remainingUncertainties) {
    console.log(`• ${uncertainty}`);
  }

  console.log("\n--- Recommendations ---");
  for (const rec of result.recommendations) {
    console.log(`• ${rec}`);
  }

  return result;
}

/**
 * Multi-topic comparison with trend analysis
 */
async function multiTopicAnalysis() {
  console.log("\n=== MULTI-TOPIC ANALYSIS ===\n");

  const topics = [
    {
      topic: "Climate change is primarily caused by human activity",
      domain: "science",
    },
    {
      topic: "Universal basic income would reduce poverty",
      domain: "economics",
    },
    {
      topic: "Remote work is equally productive as office work",
      domain: "business",
    },
    {
      topic: "Consciousness can be explained by physical brain processes",
      domain: "philosophy",
    },
  ];

  const results = [];

  for (const { topic, domain } of topics) {
    console.log(`\n[${domain.toUpperCase()}] ${topic}`);

    const orchestrator = new DebateOrchestrator({
      maxRounds: 3,
      consensusThreshold: 0.8,
      enableMetaCritic: domain === "science" || domain === "economics",
      enableEvidenceHunter: domain === "science" || domain === "business",
    });

    const result = await orchestrator.startDebate(topic);

    results.push({
      topic,
      domain,
      confidence: result.confidence,
      probability: result.probability,
      consensus: result.consensusScore,
      quality: result.qualityScore,
      rounds: result.rounds,
    });

    console.log(`Result: ${(result.probability * 100).toFixed(1)}% probability, ${(result.confidence * 100).toFixed(1)}% confidence`);
  }

  // Print comparative analysis
  console.log("\n=== COMPARATIVE ANALYSIS ===\n");
  console.log("Topic".padEnd(50) + "Prob".padEnd(8) + "Conf".padEnd(8) + "Qual".padEnd(8) + "Rounds");
  console.log("=".repeat(82));

  results
    .sort((a, b) => b.confidence - a.confidence)
    .forEach(r => {
      console.log(
        r.topic.substring(0, 48).padEnd(50) +
        `${(r.probability * 100).toFixed(0)}%`.padEnd(8) +
        `${(r.confidence * 100).toFixed(0)}%`.padEnd(8) +
        `${(r.quality * 100).toFixed(0)}%`.padEnd(8) +
        r.rounds.toString()
      );
    });

  return results;
}

/**
 * Debate with manual intervention
 */
async function interactiveDebate() {
  console.log("\n=== INTERACTIVE DEBATE ===\n");

  const orchestrator = new DebateOrchestrator({
    maxRounds: 10, // Set high, we'll stop manually
    consensusThreshold: 0.9,
    enableMetaCritic: true,
    enableEvidenceHunter: true,
  });

  let shouldContinue = true;

  orchestrator.onEvent((event) => {
    if (event.type === "round_end") {
      const roundData = event.data as RoundResult;

      console.log(`\n--- Round ${roundData.round} Summary ---`);
      console.log(`Probability: ${(roundData.probability.probability * 100).toFixed(1)}%`);

      if (roundData.consensus) {
        const consensusScore = roundData.consensus.score;
        console.log(`Consensus: ${(consensusScore * 100).toFixed(1)}%`);

        // Stop early if high consensus reached
        if (consensusScore >= 0.9) {
          console.log("\n>>> High consensus reached! Stopping debate early.");
          shouldContinue = false;
        }
      }

      if (roundData.quality) {
        console.log(`Quality: ${(roundData.quality.overall * 100).toFixed(1)}%`);
      }

      // Check for convergence
      if (roundData.probability.confidence > 0.85) {
        const prob = roundData.probability.probability;
        console.log(`\n>>> High confidence (${(prob * 100).toFixed(1)}%) reached.`);
      }
    }
  });

  const result = await orchestrator.startDebate(
    "The benefits of space exploration outweigh the costs"
  );

  console.log("\n=== FINAL RESULT ===");
  printDetailedResult(result);

  return result;
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

function printDetailedResult(result: DebateResult) {
  console.log("\n=== DETAILED RESULT ===\n");
  console.log(`Proposition: ${result.proposition}`);
  console.log(`\nTruth Assessment: ${result.truth}`);
  console.log(`Confidence: ${(result.confidence * 100).toFixed(1)}%`);
  console.log(`Probability: ${(result.probability * 100).toFixed(1)}%`);
  console.log(`Quality Score: ${(result.qualityScore * 100).toFixed(1)}%`);
  console.log(`Consensus Score: ${(result.consensusScore * 100).toFixed(1)}%`);
  console.log(`Rounds: ${result.rounds}`);
  console.log(`Duration: ${(result.duration / 1000).toFixed(1)}s`);

  console.log("\n--- Conclusion ---");
  console.log(result.conclusion);

  if (result.counterpoints.length > 0) {
    console.log("\n--- Counterpoints ---");
    result.counterpoints.forEach(cp => console.log(`• ${cp}`));
  }

  if (result.remainingUncertainties.length > 0) {
    console.log("\n--- Uncertainties ---");
    result.remainingUncertainties.forEach(u => console.log(`• ${u}`));
  }

  if (result.recommendations.length > 0) {
    console.log("\n--- Recommendations ---");
    result.recommendations.forEach(r => console.log(`• ${r}`));
  }

  console.log("\n--- Argument Distribution ---");
  const stanceCounts = result.argumentTrace.reduce((acc, arg) => {
    acc[arg.stance] = (acc[arg.stance] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  Object.entries(stanceCounts).forEach(([stance, count]) => {
    console.log(`  ${stance}: ${count}`);
  });
}

// ============================================================================
// MAIN
// ============================================================================

async function main() {
  try {
    // Run different debate examples

    await scientificDebate();
    // await philosophicalDebate();
    // await multiTopicAnalysis();
    // await interactiveDebate();

  } catch (error) {
    console.error("Error running complex debate:", error);
    process.exit(1);
  }
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export {
  scientificDebate,
  philosophicalDebate,
  multiTopicAnalysis,
  interactiveDebate,
};
