# Argumentation Framework

> "I've never seen agents argue their way to truth before."

A novel multi-agent architecture where truth emerges from **structured conflict**, not consensus.

## Overview

The Argumentation Framework is a revolutionary approach to multi-agent AI systems. Instead of agents collaborating toward a predetermined goal, they engage in adversarial debate following formal dialectical principles. Truth emerges from the clash of opposing viewpoints, with probabilistic confidence tracking throughout.

### Key Innovations

- **Adversarial Reasoning**: Agents debate rather than collaborate
- **Probabilistic Confidence**: All claims include probability estimates (0-1)
- **Built-in Hallucination Resistance**: Cross-examination exposes false claims
- **Meta-Cognitive Layer**: Debate quality is automatically assessed
- **Bayesian Probability Tracking**: Beliefs update as evidence accumulates

### Why This Matters

Traditional multi-agent systems suffer from:
- Confirmation bias (agents reinforce each other)
- Hallucination cascades (errors compound)
- Lack of epistemic humility (overconfidence)

The Argumentation Framework addresses these by making agents **challenge** each other's positions.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    ARGUMENTATION FRAMEWORK                   │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────┐     ┌──────────────┐                     │
│  │  Proposition │────▶│  Affirmative │                     │
│  │    Agent     │     │    Agent     │                     │
│  └──────────────┘     └──────┬───────┘                     │
│                              │                               │
│                       ┌──────▼───────┐                     │
│                       │    Devil's   │                     │
│                       │  Advocate    │                     │
│                       └──────┬───────┘                     │
│                              │                               │
│  ┌──────────────┐     ┌──────▼───────┐     ┌──────────┐  │
│  │   Negative   │◀────│   Evidence   │─────▶│ Bayesian │  │
│  │    Agent     │     │   Hunter     │     │ Updater  │  │
│  └──────┬───────┘     └──────────────┘     └─────┬────┘  │
│         │                                         │        │
│         │           ┌──────────────┐              │        │
│         └──────────▶│  Steel-Man   │──────────────┘        │
│                     │    Agent     │                       │
│                     └──────┬───────┘                       │
│                            │                                │
│                     ┌──────▼───────┐                       │
│                     │  Consensus   │                       │
│                     │   Detector   │                       │
│                     └──────┬───────┘                       │
│                            │                               │
│                     ┌──────▼───────┐                       │
│                     │   Synthesis  │                       │
│                     │    Agent     │                       │
│                     └──────┬───────┘                       │
│                            │                               │
│                     ┌──────▼───────┐                       │
│                     │ Meta-Critic  │                       │
│                     │  (Quality)   │                       │
│                     └──────────────┘                       │
└─────────────────────────────────────────────────────────────┘
```

## Agent Roles

| Role | Function |
|------|----------|
| **Proposition** | Generates initial claims to be debated |
| **Affirmative** | Defends with strongest arguments |
| **Negative** | Attacks with strongest counterarguments |
| **Devil's Advocate** | Challenges Affirmative from within |
| **Steel-Man** | Creates strongest version of opposing view |
| **Evidence Hunter** | Searches for supporting/refuting data |
| **Bayesian Updater** | Adjusts probabilities after each round |
| **Synthesis** | Extracts truth from dialectical exchange |
| **Consensus Detector** | Determines when arguments converged |
| **Meta-Critic** | Evaluates debate quality |

## Installation

```bash
npm install argumentation-framework
```

### Requirements

- Node.js 18+
- API key for Anthropic Claude or OpenAI GPT

### Environment Variables

```bash
# Required: Choose your LLM provider
export LLM_PROVIDER="anthropic"  # or "openai"

# Anthropic (if using Anthropic)
export ANTHROPIC_API_KEY="your-key-here"

# OpenAI (if using OpenAI)
export OPENAI_API_KEY="your-key-here"
```

## Quick Start

### Simple Debate

```typescript
import { orchestrateDebate } from 'argumentation-framework';

const result = await orchestrateDebate(
  "Water boils at 100°C at standard atmospheric pressure"
);

console.log(`Truth: ${result.truth}`);
console.log(`Confidence: ${(result.confidence * 100).toFixed(1)}%`);
console.log(`Probability: ${(result.probability * 100).toFixed(1)}%`);
```

### With Custom Configuration

```typescript
import { orchestrateDebate } from 'argumentation-framework';

const result = await orchestrateDebate(
  "Regular exercise improves cognitive function in adults over 65",
  {
    maxRounds: 5,
    consensusThreshold: 0.85,
    enableMetaCritic: true,
    enableEvidenceHunter: true,
    llmConfig: {
      provider: "anthropic",
      model: "claude-3-5-sonnet-20241022",
      temperature: 0.7,
    },
  }
);
```

### Real-Time Event Monitoring

```typescript
import { DebateOrchestrator } from 'argumentation-framework';

const orchestrator = new DebateOrchestrator({
  maxRounds: 10,
  consensusThreshold: 0.9,
});

orchestrator.onEvent((event) => {
  switch (event.type) {
    case 'round_start':
      console.log(`Round ${(event.data as any).round} started`);
      break;
    case 'argument_added':
      const arg = event.data as any;
      console.log(`[${arg.agentRole}] New argument: ${arg.stance}`);
      break;
    case 'consensus_reached':
      console.log('Consensus reached!');
      break;
  }
});

const result = await orchestrator.startDebate(
  "AI will achieve human-level reasoning by 2030"
);
```

## API Reference

### Main Functions

#### `orchestrateDebate(topic, config?)`

Quick function to start and run a complete debate.

**Parameters:**
- `topic` (string): The topic to debate
- `config?` (OrchestratorConfig): Optional configuration

**Returns:** `Promise<DebateResult>`

### Classes

#### `DebateOrchestrator`

Main class for managing debates.

**Methods:**
- `startDebate(topic)` - Start a new debate
- `runRound()` - Run a single round
- `shouldContinue()` - Check if debate should continue
- `checkConsensus()` - Check for consensus
- `getDebateState()` - Get current state
- `onEvent(callback)` - Register event listener
- `stopDebate()` - Stop current debate

#### `BayesianUpdater`

Standalone probability tracking module.

**Methods:**
- `updateFromEvidence(proposition, probability, evidence)` - Update from evidence
- `updateFromArgument(proposition, probability, argument)` - Update from argument
- `getHistory(proposition)` - Get probability history
- `getConvergenceScore(proposition)` - Calculate convergence

#### `ConsensusDetector`

Standalone consensus detection module.

**Methods:**
- `analyze(state)` - Calculate consensus metrics
- `hasConsensus(state, threshold?)` - Check if consensus reached

### Types

```typescript
interface DebateResult {
  debateId: string;
  proposition: string;
  truth: string;              // Final truth assessment
  confidence: number;         // 0-1
  probability: number;        // 0-1
  argumentTrace: Argument[];
  evidenceSummary: Evidence[];
  qualityScore: number;       // 0-1
  consensusScore: number;     // 0-1
  rounds: number;
  duration: number;           // milliseconds
  conclusion: string;
  counterpoints: string[];
  remainingUncertainties: string[];
  recommendations: string[];
  timestamp: number;
}
```

## Examples

The framework includes several examples:

### Simple Debate
```bash
npm run example:simple
```
Demonstrates basic usage with a factual claim.

### Complex Debate
```bash
npm run example:complex
```
Shows advanced features including:
- Scientific debates with evidence gathering
- Philosophical debates with nuanced positions
- Multi-topic comparison
- Interactive debate with real-time monitoring

## Testing

```bash
# Run all tests
npm test

# Run with UI
npm run test:ui

# Coverage report
npm test -- --coverage
```

## Configuration

### Orchestrator Config

```typescript
interface OrchestratorConfig {
  maxRounds?: number;              // Default: 5
  consensusThreshold?: number;     // Default: 0.85
  qualityThreshold?: number;       // Default: 0.6
  enableMetaCritic?: boolean;      // Default: true
  enableEvidenceHunter?: boolean;  // Default: true
  agents?: Partial<Record<DebateRole, AgentConfig>>;
  llmConfig?: LLMConfig;
}
```

### LLM Config

```typescript
interface LLMConfig {
  provider: "anthropic" | "openai";
  apiKey?: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
  timeout?: number;
}
```

## Research Background

This implementation is based on research identifying the Argumentation Framework as one of the most promising novel multi-agent architectures for 2026.

**Key Research Findings:**
- Truth emerges from structured conflict, not consensus
- Adversarial alignment dramatically reduces hallucinations
- Probabilistic confidence provides epistemic humility
- Meta-cognitive quality assessment enables self-improvement

For more details, see the [Multi-Agent Architecture Research Report 2026](https://github.com/anthropics/anthropic-quickstarts/tree/main/argumentation-framework).

## Vision

> "I've never seen agents argue their way to truth before."

The Argumentation Framework represents a qualitatively different approach to multi-agent AI. Instead of collaboration-based systems where agents work toward consensus, this framework embraces dialectical conflict as a path to truth.

**Qualitative Differences:**
1. **Conflict over Consensus**: Agents challenge rather than reinforce
2. **Probabilistic over Binary**: All claims include confidence intervals
3. **Meta-Cognitive**: System evaluates its own reasoning quality
4. **Hallucination-Resistant**: Cross-examination exposes false claims

## License

MIT

## Contributing

Contributions welcome! Areas for improvement:
- Additional evidence sources (web search, databases)
- Visual debate graphs and argument mapping
- Export formats (Markdown, PDF, JSON)
- Performance optimizations
- Additional agent roles

## Acknowledgments

Based on research into novel multi-agent architectures for 2026. Inspired by dialectical methods in philosophy, Bayesian reasoning in statistics, and adversarial training in machine learning.
