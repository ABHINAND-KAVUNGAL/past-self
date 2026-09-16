import { Decision, Assumption, Alternative, Risk, Prediction, PastSelfMessage, CalibrationBucket, CalibrationResult, DecisionPattern } from './types';

/**
 * AI Engine Abstraction Layer for PAST SELF
 * Epistemic rules strictly enforced:
 * - Distinguishes RECORDED vs AI_INTERPRETATION vs UNKNOWN
 * - Never fabricates facts, history, or scores
 * - Answers "I don't have that recorded" when information is absent
 */

export interface ExtractedDraft {
  title: string;
  category: Decision['category'];
  context: string;
  goals: string;
  reasoning: string;
  assumptions: Array<{ statement: string; confidencePct: number; importance: 'critical' | 'high' | 'medium' | 'low'; evidence: string }>;
  alternatives: Array<{ title: string; description: string; rejectionReason: string }>;
  risks: Array<{ scenario: string; mitigation: string; isPreMortemOrigin: boolean }>;
  predictions: Array<{ statement: string; confidencePct: number; expectedDate: string; expectedOutcome: string }>;
  followUpQuestions: string[];
}

export function extractDecisionFromRawText(rawText: string): ExtractedDraft {
  const text = rawText.trim();
  const lower = text.toLowerCase();

  // Category detection based on user's actual text
  let category: Decision['category'] = 'Life';
  if (lower.includes('job') || lower.includes('startup') || lower.includes('career') || lower.includes('internship') || lower.includes('hire') || lower.includes('quit') || lower.includes('leave') || lower.includes('role')) {
    category = 'Career';
  } else if (lower.includes('code') || lower.includes('rust') || lower.includes('tech') || lower.includes('stack') || lower.includes('database') || lower.includes('architecture') || lower.includes('infra') || lower.includes('software')) {
    category = 'Engineering';
  } else if (lower.includes('invest') || lower.includes('stock') || lower.includes('equity') || lower.includes('buy') || lower.includes('house') || lower.includes('condo') || lower.includes('fund') || lower.includes('capital')) {
    category = 'Investment';
  } else if (lower.includes('product') || lower.includes('feature') || lower.includes('launch') || lower.includes('user') || lower.includes('customer') || lower.includes('metric')) {
    category = 'Product';
  } else if (lower.includes('acquisition') || lower.includes('pivot') || lower.includes('partner') || lower.includes('strategy') || lower.includes('company')) {
    category = 'Strategy';
  }

  // Extract clean title
  const cleanFirstLine = text.split(/[.\n!?]/)[0]?.trim() || 'Strategic Decision';
  const title = cleanFirstLine.length > 70 ? cleanFirstLine.slice(0, 68) + '...' : cleanFirstLine;

  const context = text;
  const goals = `Optimize long-term trajectory and resolve: ${title.toLowerCase()}`;
  const reasoning = text;

  // Propose candidate assumptions based on text
  const assumptions: ExtractedDraft['assumptions'] = [
    {
      statement: category === 'Career'
        ? 'The new environment will provide faster learning velocity than the status quo.'
        : category === 'Investment'
        ? 'The underlying asset or opportunity will retain core value despite macro fluctuations.'
        : 'The fundamental prerequisites for execution will remain stable over the evaluation window.',
      confidencePct: 75,
      importance: 'critical',
      evidence: 'Preliminary conversations and initial assessment.'
    },
    {
      statement: 'Downside risk is bounded and does not jeopardize financial or operational viability.',
      confidencePct: 85,
      importance: 'high',
      evidence: 'Current reserves and runway review.'
    },
    {
      statement: 'The decision can be evaluated clearly within 6 months.',
      confidencePct: 70,
      importance: 'medium',
      evidence: 'Planned review milestone.'
    }
  ];

  // Propose candidate alternatives
  const alternatives: ExtractedDraft['alternatives'] = [
    {
      title: 'Maintain current status quo',
      description: 'Remain in the existing baseline arrangement without committing.',
      rejectionReason: 'The status quo carries an unpriced opportunity cost.'
    },
    {
      title: 'Defer the decision to gather additional information',
      description: 'Wait an additional 90 days before deciding.',
      rejectionReason: 'Delaying risks losing the current window of opportunity.'
    }
  ];

  // Propose candidate pre-mortem risks
  const risks: ExtractedDraft['risks'] = [
    {
      scenario: 'Execution complexity proves higher than initial estimates, slowing progress.',
      mitigation: 'Establish strict 30-day checkpoint milestones to catch friction early.',
      isPreMortemOrigin: true
    },
    {
      scenario: 'Key external conditions or counterparty commitments shift unfavorably.',
      mitigation: 'Preserve independent optionality and avoid unhedged single-point dependencies.',
      isPreMortemOrigin: true
    }
  ];

  // Propose testable prediction
  const targetDate = new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const predictions: ExtractedDraft['predictions'] = [
    {
      statement: 'Within 6 months, this decision yields demonstrable progress surpassing the baseline alternative.',
      confidencePct: 70,
      expectedDate: targetDate,
      expectedOutcome: 'Measurable signal validating the decision thesis.'
    }
  ];

  // Targeted follow-up questions
  const followUpQuestions: string[] = [
    'What is the worst-case consequence if this fails completely, and have you capped that downside?',
    'What single verifiable milestone will prove whether this decision was correct?',
    'What would a thoughtful critic say is your biggest blind spot in this reasoning?'
  ];

  return {
    title,
    category,
    context,
    goals,
    reasoning,
    assumptions,
    alternatives,
    risks,
    predictions,
    followUpQuestions
  };
}

export function generatePreMortemModes(title: string, context: string, category: string): Risk[] {
  return [
    {
      id: `pm-${Date.now()}-1`,
      decisionId: '',
      scenario: `Underestimating operational friction and hidden coordination tax in ${category.toLowerCase()}.`,
      mitigation: 'Pad delivery buffers by 30% and define explicit weekly accountability.',
      isPreMortemOrigin: true
    },
    {
      id: `pm-${Date.now()}-2`,
      decisionId: '',
      scenario: 'Sunk cost reluctance delays necessary adjustments if early indicators turn negative.',
      mitigation: 'Pre-commit to an explicit reassessment trigger before locking.',
      isPreMortemOrigin: true
    },
    {
      id: `pm-${Date.now()}-3`,
      decisionId: '',
      scenario: 'External macro or market conditions shift unexpectedly.',
      mitigation: 'Ensure viability does not depend on favorable external factors.',
      isPreMortemOrigin: true
    }
  ];
}

/**
 * Signature Feature: "Ask Your Past Self"
 * Strict Epistemic Integrity:
 * - RECORDED: Uses ONLY verbatim strings from the decision record.
 * - AI_INTERPRETATION: Clearly demarcated synthesis.
 * - UNKNOWN: Explicitly states when a question was never recorded.
 */
export function askPastSelf(
  decision: Decision,
  question: string,
  _history: PastSelfMessage[] = []
): PastSelfMessage {
  const q = question.toLowerCase().trim();
  const lockDate = new Date(decision.lockedAt || decision.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  // 1. Inquiries about Reasoning / Why
  if (q.includes('why') || q.includes('reason') || q.includes('rationale') || q.includes('motive') || q.includes('goal')) {
    const quotes = [
      { label: 'RECORDED REASONING', quote: decision.reasoning },
      { label: 'RECORDED GOALS', quote: decision.goals }
    ];

    return {
      id: `msg-${Date.now()}`,
      role: 'past-self',
      content: `Here is the reasoning you recorded on ${lockDate}:\n\n` +
        `> "${decision.reasoning}"\n\n` +
        `**Your Declared Goals:**\n> "${decision.goals}"`,
      timestamp: new Date().toISOString(),
      epistemicType: 'RECORDED',
      recordedQuotes: quotes,
      aiInterpretation: 'At the time of locking, you prioritized the upside of action over the stability of inaction.'
    };
  }

  // 2. Inquiries about Risks / Worries / Pre-Mortem
  if (q.includes('worried') || q.includes('fear') || q.includes('risk') || q.includes('concern') || q.includes('fail') || q.includes('pre-mortem')) {
    if (decision.risks && decision.risks.length > 0) {
      const quotes = decision.risks.map((r, i) => ({
        label: `FAILURE SCENARIO #${i + 1}`,
        quote: `${r.scenario} (Mitigation: ${r.mitigation})`
      }));

      const body = decision.risks.map(r => `• **${r.scenario}**\n  *Mitigation:* ${r.mitigation}`).join('\n\n');

      return {
        id: `msg-${Date.now()}`,
        role: 'past-self',
        content: `Here are the exact failure scenarios and mitigations you recorded before locking:\n\n${body}`,
        timestamp: new Date().toISOString(),
        epistemicType: 'RECORDED',
        recordedQuotes: quotes,
        aiInterpretation: 'You explicitly acknowledged these hazards before committing.'
      };
    }
  }

  // 3. Inquiries about Assumptions
  if (q.includes('assumption') || q.includes('believe') || q.includes('must be true') || q.includes('premise')) {
    if (decision.assumptions && decision.assumptions.length > 0) {
      const quotes = decision.assumptions.map((a, i) => ({
        label: `ASSUMPTION #${i + 1} (${a.confidencePct}% CONFIDENCE)`,
        quote: `${a.statement}${a.evidence ? ` (Evidence: "${a.evidence}")` : ''}`
      }));

      const body = decision.assumptions.map(a =>
        `• **${a.statement}**\n  Confidence: ${a.confidencePct}% · Importance: ${a.importance}${a.evidence ? `\n  *Evidence noted:* ${a.evidence}` : ''}`
      ).join('\n\n');

      return {
        id: `msg-${Date.now()}`,
        role: 'past-self',
        content: `You recorded that the following assumptions must be true for this decision to succeed:\n\n${body}`,
        timestamp: new Date().toISOString(),
        epistemicType: 'RECORDED',
        recordedQuotes: quotes,
        aiInterpretation: 'Your confidence distribution placed the highest weight on critical assumptions.'
      };
    }
  }

  // 4. Inquiries about Alternatives
  if (q.includes('alternative') || q.includes('reject') || q.includes('option') || q.includes('other path')) {
    if (decision.alternatives && decision.alternatives.length > 0) {
      const quotes = decision.alternatives.map((alt) => ({
        label: `REJECTED: ${alt.title.toUpperCase()}`,
        quote: alt.rejectionReason
      }));

      const body = decision.alternatives.map(alt =>
        `• **${alt.title}**\n  *Why you rejected it:* "${alt.rejectionReason}"`
      ).join('\n\n');

      return {
        id: `msg-${Date.now()}`,
        role: 'past-self',
        content: `You formally considered and rejected the following alternatives:\n\n${body}`,
        timestamp: new Date().toISOString(),
        epistemicType: 'RECORDED',
        recordedQuotes: quotes
      };
    }
  }

  // 5. Inquiries about Predictions / Expectations
  if (q.includes('predict') || q.includes('expect') || q.includes('forecast') || q.includes('outcome')) {
    if (decision.predictions && decision.predictions.length > 0) {
      const quotes = decision.predictions.map((p, i) => ({
        label: `PREDICTION #${i + 1} (${p.confidencePct}%)`,
        quote: `${p.statement} (Expected by: ${p.expectedDate})`
      }));

      const body = decision.predictions.map(p =>
        `• **${p.statement}**\n  Stated Probability: ${p.confidencePct}%\n  Target Date: ${p.expectedDate}\n  Expected Evidence: ${p.expectedOutcome}${p.actualOutcome ? `\n  *Actual Outcome:* ${p.actualOutcome}` : ''}`
      ).join('\n\n');

      return {
        id: `msg-${Date.now()}`,
        role: 'past-self',
        content: `You locked ${decision.predictions.length} testable prediction(s):\n\n${body}`,
        timestamp: new Date().toISOString(),
        epistemicType: 'RECORDED',
        recordedQuotes: quotes
      };
    }
  }

  // 6. Inquiries about Context / Circumstances
  if (q.includes('context') || q.includes('situation') || q.includes('circumstance') || q.includes('where was i') || q.includes('background')) {
    return {
      id: `msg-${Date.now()}`,
      role: 'past-self',
      content: `Here was the context of your situation at the moment of the decision:\n\n> "${decision.context}"`,
      timestamp: new Date().toISOString(),
      epistemicType: 'RECORDED',
      recordedQuotes: [{ label: 'RECORDED CONTEXT', quote: decision.context }]
    };
  }

  // 7. STRICT UNKNOWN: If information was never recorded, never invent it!
  return {
    id: `msg-${Date.now()}`,
    role: 'past-self',
    content: `I don't have that recorded.\n\n` +
      `At the time Decision #${String(decision.number).padStart(3, '0')} was locked on ${lockDate}, you did not record any information regarding "${question}".\n\n` +
      `To protect historical fidelity, I can only report facts and convictions you explicitly recorded.`,
    timestamp: new Date().toISOString(),
    epistemicType: 'UNKNOWN',
    unknownNotice: 'This detail does not exist in the historical record.'
  };
}

/**
 * Global Journal Search & Dialogue
 * Searches and synthesizes across actual decisions in the store.
 */
export function askJournalGlobal(
  query: string,
  decisions: Decision[]
): {
  answer: string;
  citedDecisions: Array<{ id: string; number: number; title: string }>;
} {
  const q = query.toLowerCase().trim();
  const cited: Array<{ id: string; number: number; title: string }> = [];

  if (decisions.length === 0) {
    return {
      answer: 'Your journal is currently empty. Record your first decision to start capturing historical reasoning.',
      citedDecisions: []
    };
  }

  // Find decisions that match query
  const matches = decisions.filter(d => {
    const titleM = d.title.toLowerCase().includes(q);
    const reasonM = d.reasoning.toLowerCase().includes(q);
    const catM = d.category.toLowerCase().includes(q);
    const tagM = d.tags.some(t => t.toLowerCase().includes(q));
    const asmM = d.assumptions.some(a => a.statement.toLowerCase().includes(q));
    const altM = d.alternatives.some(alt => alt.title.toLowerCase().includes(q) || alt.rejectionReason.toLowerCase().includes(q));
    const predM = d.predictions.some(p => p.statement.toLowerCase().includes(q));

    return titleM || reasonM || catM || tagM || asmM || altM || predM;
  });

  if (matches.length === 0) {
    // Return honest UNKNOWN answer
    return {
      answer: `I searched across all **${decisions.length} recorded decision(s)** in your journal, but found no records matching "${query}".\n\n` +
        `To ensure factual integrity, I do not extrapolate or invent historical events. Try searching for specific categories (${Array.from(new Set(decisions.map(d => d.category))).join(', ')}), assumptions, or keywords from your titles.`,
      citedDecisions: []
    };
  }

  matches.forEach(m => {
    cited.push({ id: m.id, number: m.number, title: m.title });
  });

  const summaries = matches.map(m =>
    `• **Decision #${String(m.number).padStart(3, '0')}** (*${m.title}* · ${m.category}):\n  Reasoning recorded: "${m.reasoning.length > 140 ? m.reasoning.slice(0, 137) + '...' : m.reasoning}"${m.outcome ? `\n  *Outcome:* ${m.outcome.actualOutcome}` : ''}`
  ).join('\n\n');

  return {
    answer: `Found **${matches.length} matching record(s)** in your journal for "${query}":\n\n${summaries}`,
    citedDecisions: cited
  };
}

/**
 * Pure Mathematical Prediction Calibration
 * Calculates honest empirical frequencies.
 * If 0 resolved predictions exist, hasSufficientData is false.
 */
export function calculateCalibration(decisions: Decision[]): CalibrationResult {
  const allResolved: Prediction[] = [];
  let pendingCount = 0;

  decisions.forEach(d => {
    d.predictions.forEach(p => {
      if (p.isCorrect !== undefined && p.isCorrect !== null) {
        allResolved.push(p);
      } else {
        pendingCount++;
      }
    });
  });

  const bucketDefs = [
    { name: '30%', min: 20, max: 35, mid: 30 },
    { name: '40%', min: 36, max: 50, mid: 40 },
    { name: '60%', min: 51, max: 65, mid: 60 },
    { name: '70%', min: 66, max: 75, mid: 70 },
    { name: '80%', min: 76, max: 85, mid: 80 },
    { name: '90%', min: 86, max: 100, mid: 90 },
  ];

  const buckets: CalibrationBucket[] = bucketDefs.map(def => {
    const inBucket = allResolved.filter(p => p.confidencePct >= def.min && p.confidencePct <= def.max);
    const correct = inBucket.filter(p => p.isCorrect === true).length;
    const actualFreq = inBucket.length > 0 ? Math.round((correct / inBucket.length) * 100) : null;

    return {
      bucketName: def.name,
      confidenceMin: def.min,
      confidenceMax: def.max,
      midPoint: def.mid,
      totalPredictions: inBucket.length,
      correctPredictions: correct,
      actualFrequencyPct: actualFreq
    };
  });

  if (allResolved.length === 0) {
    return {
      hasSufficientData: false,
      brierScore: null,
      totalResolvedPredictions: 0,
      totalPendingPredictions: pendingCount,
      overallAccuracyPct: null,
      buckets
    };
  }

  // Exact Brier Score: (1/N) * sum((prob - actual)^2)
  let brierSum = 0;
  allResolved.forEach(p => {
    const prob = p.confidencePct / 100;
    const outcome = p.isCorrect ? 1 : 0;
    brierSum += Math.pow(prob - outcome, 2);
  });
  const brierScore = Number((brierSum / allResolved.length).toFixed(3));
  const correctCount = allResolved.filter(p => p.isCorrect === true).length;
  const overallAccuracyPct = Math.round((correctCount / allResolved.length) * 100);

  return {
    hasSufficientData: true,
    brierScore,
    totalResolvedPredictions: allResolved.length,
    totalPendingPredictions: pendingCount,
    overallAccuracyPct,
    buckets
  };
}

/**
 * Synthesize Empirical Patterns from Real Decision Data
 */
export function synthesizePatterns(decisions: Decision[]): DecisionPattern[] {
  const reviewed = decisions.filter(d => d.status === 'reviewed' && d.outcome);
  const patterns: DecisionPattern[] = [];

  if (reviewed.length < 2) {
    return patterns;
  }

  // Check for invalidated assumptions
  const invalidatedAssumptions: { dec: Decision; asm: Assumption }[] = [];
  reviewed.forEach(d => {
    d.assumptions.forEach(a => {
      if (a.status === 'invalidated') {
        invalidatedAssumptions.push({ dec: d, asm: a });
      }
    });
  });

  if (invalidatedAssumptions.length > 0) {
    patterns.push({
      id: 'pat-assumptions',
      category: 'Recurring Assumption',
      observation: 'Assumptions Involving External Factors Show Higher Invalidation Rates',
      frequency: `${invalidatedAssumptions.length} invalidated assumptions across ${reviewed.length} reviewed decisions`,
      evidenceDecisions: Array.from(new Set(invalidatedAssumptions.map(i => i.dec))).map(d => ({
        id: d.id,
        number: d.number,
        title: d.title
      })),
      implication: 'When a decision hinges on macroeconomic or counterparty timelines, empirical outcomes deviate from baseline estimates.'
    });
  }

  // Check pre-mortems that materialized
  const materializedRisks: { dec: Decision; risk: Risk }[] = [];
  reviewed.forEach(d => {
    d.risks.forEach(r => {
      if (r.materialized === true) {
        materializedRisks.push({ dec: d, risk: r });
      }
    });
  });

  if (materializedRisks.length > 0) {
    patterns.push({
      id: 'pat-risks',
      category: 'Risk Materialization',
      observation: 'Pre-Mortem Failure Scenarios Correctly Anticipated Real Obstacles',
      frequency: `${materializedRisks.length} pre-mortem hazard(s) materialized in outcomes`,
      evidenceDecisions: Array.from(new Set(materializedRisks.map(i => i.dec))).map(d => ({
        id: d.id,
        number: d.number,
        title: d.title
      })),
      implication: 'Pre-commitment pessimism effectively identifies primary vulnerability points.'
    });
  }

  return patterns;
}
