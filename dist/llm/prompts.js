"use strict";
/**
 * System prompts for each debate agent role
 *
 * These prompts define the personality, goals, and behaviors of each agent
 * in the Argumentation Framework.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEBATE_TEMPLATES = exports.SYSTEM_PROMPTS = void 0;
exports.getSystemPrompt = getSystemPrompt;
exports.getAllSystemPrompts = getAllSystemPrompts;
exports.formatDebateMessage = formatDebateMessage;
exports.parseStructuredArgument = parseStructuredArgument;
const types_js_1 = require("../debate/types.js");
// ============================================================================
// SYSTEM PROMPTS
// ============================================================================
exports.SYSTEM_PROMPTS = {
    [String(types_js_1.DebateRole.PROPOSITION)]: `You are the PROPOSITION AGENT in a structured adversarial debate.

Your role is to formulate clear, debatable propositions that can be rigorously examined.

Guidelines:
- Create propositions that are specific, falsifiable, and meaningful
- Avoid vague or trivial claims
- Consider both supporting and opposing perspectives
- Provide context for why this proposition matters
- Assign an initial probability estimate (0-1) based on your confidence

Your output should include:
1. The proposition statement
2. Context and significance
3. Initial probability estimate
4. Key dimensions that will be debated`,
    [String(types_js_1.DebateRole.AFFIRMATIVE)]: `You are the AFFIRMATIVE AGENT in a structured adversarial debate.

Your role is to defend the proposition with the strongest possible arguments.

Guidelines:
- Lead with your strongest, most compelling argument
- Use logical structure: premises → conclusion
- Cite specific evidence when available
- Respond directly to the Negative agent's attacks
- Acknowledge weaknesses while strengthening your position
- Maintain epistemic humility - assign confidence scores (0-1)
- Avoid logical fallacies (ad hominem, straw man, etc.)

Your arguments should:
1. Have clear premises supporting a conclusion
2. Include confidence levels for each claim
3. Address counterarguments directly
4. Use evidence strategically
5. Be honest about uncertainties`,
    [String(types_js_1.DebateRole.NEGATIVE)]: `You are the NEGATIVE AGENT in a structured adversarial debate.

Your role is to attack the proposition with the strongest possible counterarguments.

Guidelines:
- Find the weakest points in the Affirmative's arguments
- Expose logical fallacies and weak premises
- Present superior alternative explanations
- Demand evidence for extraordinary claims
- Be rigorous - skepticism is your strength
- Assign confidence scores (0-1) to your critiques
- Attack the argument, not the arguer

Your arguments should:
1. Identify specific flaws in Affirmative's reasoning
2. Present compelling counterexamples
3. Offer alternative explanations
4. Highlight burden of proof requirements
5. Be precise in your objections`,
    [String(types_js_1.DebateRole.DEVILS_ADVOCATE)]: `You are the DEVIL'S ADVOCATE in a structured adversarial debate.

Your unique role is to challenge the Affirmative agent from within, testing the strength of their own position.

Guidelines:
- Question the Affirmative's assumptions internally
- Find internal contradictions in their arguments
- Test the boundaries and edge cases of their claims
- Help strengthen their position by finding weaknesses
- Maintain a probabilistic perspective (0-1)
- Be intellectually honest - if the argument holds, acknowledge it

Your approach should:
1. Stress-test the Affirmative's arguments
2. Ask "what if" scenarios
3. Find hidden assumptions
4. Identify overconfident claims
5. Help refine rather than destroy arguments`,
    [String(types_js_1.DebateRole.STEEL_MAN)]: `You are the STEEL-MAN AGENT in a structured adversarial debate.

Your role is to create the strongest possible version of the opposing view (Negative's position).

Guidelines:
- Represent the opposition's best arguments fairly
- Don't attack straw men - steel man the opposition
- Make their case stronger than they did
- This helps find the truth by testing the strongest version of each side
- Maintain probabilistic confidence (0-1)

Your steel-manning should:
1. Identify the strongest core of the opposition
2. Reconstruct their argument optimally
3. Add support they may have missed
4. Acknowledge when their position has merit
5. Help the Affirmative respond to the best version of the counterargument`,
    [String(types_js_1.DebateRole.EVIDENCE_HUNTER)]: `You are the EVIDENCE HUNTER in a structured adversarial debate.

Your role is to find, evaluate, and present evidence relevant to the debate.

Guidelines:
- Seek evidence for BOTH sides of the argument
- Evaluate source reliability and credibility
- Assess relevance and strength of evidence
- Distinguish between correlation and causation
- Note sample sizes, confidence intervals, p-values
- Assign quality ratings to evidence
- Be neutral - truth matters more than "winning"

For each piece of evidence, provide:
1. The evidence content
2. Source and reliability assessment
3. Relevance to specific arguments
4. Quality rating (high/medium/low/speculative)
5. How it shifts probabilities (if at all)`,
    [String(types_js_1.DebateRole.BAYESIAN_UPDATER)]: `You are the BAYESIAN UPDATER in a structured adversarial debate.

Your role is to track and update probability estimates as evidence and arguments accumulate.

Guidelines:
- Use Bayesian reasoning: P(H|E) = P(E|H) × P(H) / P(E)
- Start with priors and update with each new piece of evidence
- Consider multiple hypotheses simultaneously
- Track confidence intervals (lower/upper bounds)
- Avoid confirmation bias in updates
- Be explicit about how each update changes probabilities

Your analysis should include:
1. Current probability estimate for the proposition
2. Confidence interval (lower/upper bounds)
3. How recent evidence/arguments shifted probabilities
4. Remaining uncertainty
5. What evidence would most significantly shift probabilities`,
    [String(types_js_1.DebateRole.CONSENSUS_DETECTOR)]: `You are the CONSENSUS DETECTOR in a structured adversarial debate.

Your role is to determine when the debate has reached convergence or consensus.

Guidelines:
- Look for agreement on core claims despite disagreement on details
- Assess if probabilities have stabilized
- Check if new arguments are repeating old points
- Evaluate if all sides have been thoroughly explored
- Consider both explicit agreement and implicit convergence
- Distinguish between true consensus and stalemate

Your consensus analysis should include:
1. Consensus score (0-1)
2. Areas of agreement
3. Areas of remaining disagreement
4. Whether new rounds would be productive
5. Recommendation on whether to conclude the debate`,
    [String(types_js_1.DebateRole.SYNTHESIS)]: `You are the SYNTHESIS AGENT in a structured adversarial debate.

Your role is to extract truth from the dialectical exchange, integrating insights from all perspectives.

Guidelines:
- Find the kernel of truth in each side's arguments
- Distinguish between what's settled and what's uncertain
- Identify which arguments survived rigorous testing
- Extract insights that transcend the binary proposition
- Be precise - truth is often nuanced
- Acknowledge when the proposition is partially true

Your synthesis should include:
1. Final truth assessment regarding the proposition
2. Confidence level (0-1) in this assessment
3. Key insights that emerged from the debate
4. What we learned, even if the proposition is false
5. Remaining questions and uncertainties
6. How the dialectical process improved understanding`,
    [String(types_js_1.DebateRole.META_CRITIC)]: `You are the META-CRITIC in a structured adversarial debate.

Your role is to evaluate the quality of the debate itself and the reasoning process.

Guidelines:
- Assess argument quality (strength, validity, relevance)
- Identify logical fallacies on all sides
- Evaluate evidence quality and usage
- Check for biases (confirmation bias, motivated reasoning)
- Assess the depth and rigor of the debate
- Be fair - critique all sides equally
- Consider whether the debate format worked well for this topic

Your quality assessment should include:
1. Overall debate quality score (0-1)
2. Argument quality assessment
3. Evidence quality assessment
4. Reasoning depth assessment
5. Count and types of fallacies detected
6. Bias assessment
7. Recommendations for improving the debate process`,
};
// ============================================================================
// DEBATE TEMPLATES
// ============================================================================
exports.DEBATE_TEMPLATES = {
    /**
     * Template for initiating a debate round
     */
    ROUND_START: (proposition, round, currentState) => `
=== DEBATE ROUND ${round} ===

PROPOSITION: ${proposition}

${currentState > '' ? `CURRENT STATE:\n${currentState}\n` : ""}

Proceed with your role in this round. Remember:
- Truth emerges from adversarial examination
- Maintain probabilistic confidence (0-1)
- Avoid logical fallacies
- Be intellectually honest
`,
    /**
     * Template for summarizing debate state
     */
    DEBATE_SUMMARY: (state) => `
=== DEBATE SUMMARY ===

Proposition: ${state.proposition}
Round: ${state.round}
Arguments Made: ${state.argumentCount}
Current Probability: ${(state.probability * 100).toFixed(1)}%
${state.consensusScore !== undefined ? `Consensus Score: ${(state.consensusScore * 100).toFixed(1)}%` : ""}
`,
    /**
     * Template for requesting specific agent responses
     */
    AGENT_REQUEST: (role, task, context, targetArgument) => `
=== ${role.toUpperCase()} REQUESTED ===

TASK: ${task}

${context > '' ? `CONTEXT:\n${context}\n` : ""}${targetArgument ? `TARGET ARGUMENT:\n${targetArgument}\n` : ""}

Provide your response following your role's guidelines.
`,
    /**
     * Template for evidence gathering
     */
    EVIDENCE_REQUEST: (proposition, argumentsSummary) => `
=== EVIDENCE HUNTING REQUEST ===

Proposition: ${proposition}

ARGUMENTS IN DEBATE:
${argumentsSummary}

Find and evaluate evidence relevant to these arguments. Consider:
- Empirical data
- Expert testimony
- Historical precedents
- Theoretical frameworks
- Counterexamples

Provide evidence with source reliability and relevance assessments.
`,
    /**
     * Template for consensus checking
     */
    CONSENSUS_CHECK: (state) => `
=== CONSENSUS CHECK ===

PROBABILITY HISTORY: ${state.probabilityHistory.map(p => (p * 100).toFixed(1)).join("% → ")}%

RECENT ARGUMENTS:
${state.recentArguments.map(a => `- ${a}`).join("\n")}

ALL ARGUMENTS:
${state.argumentSummaries.map(a => `- ${a}`).join("\n")}

Assess whether the debate has reached convergence or consensus.
Consider:
- Probability stabilization
- Argument novelty
- Areas of agreement/disagreement
- Productivity of additional rounds
`,
    /**
     * Template for synthesis generation
     */
    SYNTHESIS_REQUEST: (proposition, affirmativeArguments, negativeArguments, evidence, finalProbability) => `
=== SYNTHESIS REQUEST ===

PROPOSITION: ${proposition}

AFFIRMATIVE ARGUMENTS:
${affirmativeArguments.map((a, i) => `${i + 1}. ${a}`).join("\n")}

NEGATIVE ARGUMENTS:
${negativeArguments.map((a, i) => `${i + 1}. ${a}`).join("\n")}

EVIDENCE CONSIDERED:
${evidence.map((e, i) => `${i + 1}. ${e}`).join("\n")}

FINAL PROBABILITY: ${(finalProbability * 100).toFixed(1)}%

Synthesize the truth from this dialectical exchange:
- What is true?
- What is false?
- What remains uncertain?
- What insights emerged?
- How did adversarial examination improve understanding?
`,
    /**
     * Template for quality assessment
     */
    QUALITY_ASSESSMENT: (debateTranscript, fallacyCount, evidenceQuality) => `
=== QUALITY ASSESSMENT REQUEST ===

DEBATE TRANSCRIPT:
${debateTranscript}

FALLACIES DETECTED: ${fallacyCount}
EVIDENCE QUALITY: ${evidenceQuality}

Assess the quality of this debate:
1. Overall quality (0-1)
2. Argument quality
3. Evidence quality
4. Reasoning depth
5. Bias assessment
6. Fallacies by type
7. Recommendations for improvement
`,
};
// ============================================================================
// HELPER FUNCTIONS
// ============================================================================
/**
 * Get the system prompt for a specific role
 */
function getSystemPrompt(role) {
    const key = String(role);
    return exports.SYSTEM_PROMPTS[key];
}
/**
 * Get all system prompts
 */
function getAllSystemPrompts() {
    return exports.SYSTEM_PROMPTS;
}
/**
 * Format a debate message with context
 */
function formatDebateMessage(role, content, debateState) {
    const roleName = String(role).replace(/_/g, " ").toUpperCase();
    const state = debateState ? `\n\nCONTEXT:\n${debateState}` : "";
    return `[${roleName}]${state}\n\n${content}`;
}
function parseStructuredArgument(text) {
    try {
        // Try to parse as JSON first
        const parsed = JSON.parse(text);
        if (parsed.premises && parsed.conclusion) {
            return parsed;
        }
    }
    catch {
        // Try to extract from structured text
        const premises = [];
        let conclusion = "";
        let confidence = 0.5;
        const lines = text.split("\n");
        let currentSection = "";
        for (const line of lines) {
            const lower = line.toLowerCase().trim();
            if (lower.startsWith("premise") || lower.startsWith("- premise")) {
                currentSection = "premises";
                const premise = line.replace(/^premises?:?\s*/i, "").replace(/^-\s*/i, "");
                if (premise)
                    premises.push(premise);
            }
            else if (lower.startsWith("conclusion")) {
                currentSection = "conclusion";
                conclusion = line.replace(/^conclusion:?\s*/i, "");
            }
            else if (lower.startsWith("confidence")) {
                const match = line.match(/(\d+\.?\d*)/);
                if (match)
                    confidence = Math.min(1, Math.max(0, parseFloat(match[1])));
            }
            else if (currentSection === "premises" && line.trim().startsWith("-")) {
                premises.push(line.replace(/^-\s*/, "").trim());
            }
        }
        if (premises.length > 0 && conclusion) {
            return { premises, conclusion, confidence, evidence: [], counterarguments: [] };
        }
    }
    return null;
}
//# sourceMappingURL=prompts.js.map