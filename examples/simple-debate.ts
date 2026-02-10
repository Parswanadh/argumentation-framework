/**
 * Simple Debate Example
 *
 * Demonstrates a basic debate using the Argumentation Framework
 */

import { orchestrateDebate, DebateOrchestrator } from "../src/index.js";

/**
 * Run a simple debate on a factual claim
 */
async function runSimpleDebate() {
  console.log("=== SIMPLE DEBATE EXAMPLE ===\n");
  console.log("Proposition: Water boils at 100°C at standard atmospheric pressure\n");

  const result = await orchestrateDebate(
    "Water boils at 100°C at standard atmospheric pressure",
    {
      maxRounds: 3,
      consensusThreshold: 0.85,
      enableMetaCritic: true,
      enableEvidenceHunter: true,
      llmConfig: {
        provider: "anthropic",
        temperature: 0.7,
        maxTokens: 2000,
      },
    }
  );

  console.log("\n=== DEBATE RESULT ===\n");
  console.log(`Proposition: ${result.proposition}`);
  console.log(`Truth Assessment: ${result.truth}`);
  console.log(`Confidence: ${(result.confidence * 100).toFixed(1)}%`);
  console.log(`Probability: ${(result.probability * 100).toFixed(1)}%`);
  console.log(`Quality Score: ${(result.qualityScore * 100).toFixed(1)}%`);
  console.log(`Consensus Score: ${(result.consensusScore * 100).toFixed(1)}%`);
  console.log(`Rounds: ${result.rounds}`);
  console.log(`Duration: ${(result.duration / 1000).toFixed(1)}s`);

  console.log("\n--- Conclusion ---");
  console.log(result.conclusion);

  console.log("\n--- Key Insights ---");
  for (const insight of result.recommendations.slice(0, 3)) {
    console.log(`• ${insight}`);
  }

  console.log("\n--- Argument Trace ---");
  console.log(`Total arguments: ${result.argumentTrace.length}`);
  for (const arg of result.argumentTrace.slice(-5)) {
    console.log(`  [${arg.agentRole}] ${arg.stance} - Confidence: ${(arg.confidence * 100).toFixed(0)}%`);
  }

  return result;
}

/**
 * Run a debate with real-time events
 */
async function runDebateWithEvents() {
  console.log("\n=== DEBATE WITH EVENTS EXAMPLE ===\n");

  const orchestrator = new DebateOrchestrator({
    maxRounds: 4,
    consensusThreshold: 0.8,
    enableMetaCritic: true,
    enableEvidenceHunter: true,
  });

  // Register event listener for real-time updates
  orchestrator.onEvent((event) => {
    switch (event.type) {
      case "round_start":
        console.log(`\n>>> Round ${(event.data as any).round} started`);
        break;
      case "argument_added":
        const arg = event.data as any;
        console.log(`  [${arg.agentRole}] New argument - ${arg.stance}`);
        break;
      case "evidence_added":
        console.log(`  [Evidence] New evidence found`);
        break;
      case "round_end":
        const roundData = event.data as any;
        console.log(`\n<<< Round ${roundData.round} ended`);
        if (roundData.probability) {
          console.log(`  Probability: ${(roundData.probability.probability * 100).toFixed(1)}%`);
        }
        if (roundData.consensus) {
          console.log(`  Consensus: ${(roundData.consensus.score * 100).toFixed(1)}%`);
        }
        break;
      case "debate_end":
        console.log("\n=== Debate completed ===");
        break;
    }
  });

  const result = await orchestrator.startDebate(
    "Regular exercise improves cognitive function in adults over 65"
  );

  console.log("\n=== FINAL RESULT ===");
  console.log(`Truth: ${result.truth}`);
  console.log(`Confidence: ${(result.confidence * 100).toFixed(1)}%`);

  return result;
}

/**
 * Compare multiple propositions
 */
async function comparePropositions() {
  console.log("\n=== PROPOSITION COMPARISON ===\n");

  const propositions = [
    "The Earth is approximately spherical",
    "AI will replace all human programmers by 2030",
    "Regular exercise extends lifespan",
  ];

  const results = [];

  for (const prop of propositions) {
    console.log(`\nDebating: ${prop}`);
    const result = await orchestrateDebate(prop, {
      maxRounds: 2,
      consensusThreshold: 0.8,
    });

    results.push({
      proposition: prop,
      confidence: result.confidence,
      probability: result.probability,
      rounds: result.rounds,
    });

    console.log(`→ Confidence: ${(result.confidence * 100).toFixed(1)}%, Probability: ${(result.probability * 100).toFixed(1)}%`);
  }

  console.log("\n=== COMPARISON SUMMARY ===");
  results
    .sort((a, b) => b.confidence - a.confidence)
    .forEach((r, i) => {
      console.log(`${i + 1}. ${r.proposition}`);
      console.log(`   Confidence: ${(r.confidence * 100).toFixed(1)}%, Probability: ${(r.probability * 100).toFixed(1)}%`);
    });

  return results;
}

// ============================================================================
// MAIN
// ============================================================================

async function main() {
  try {
    // Run the simple debate example
    await runSimpleDebate();

    // Run debate with events
    // await runDebateWithEvents();

    // Compare propositions
    // await comparePropositions();

  } catch (error) {
    console.error("Error running debate:", error);
    process.exit(1);
  }
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { runSimpleDebate, runDebateWithEvents, comparePropositions };
