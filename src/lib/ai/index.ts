import { AIProvider, ExtractedDecisionData, PastSelfAnswer } from './provider';

class LocalHeuristicProvider implements AIProvider {
  async extractDecision(rawText: string): Promise<ExtractedDecisionData> {
    const text = rawText.trim();
    const lower = text.toLowerCase();

    let category: ExtractedDecisionData['category'] = 'Life';
    if (lower.includes('job') || lower.includes('startup') || lower.includes('career') || lower.includes('internship') || lower.includes('role') || lower.includes('quit') || lower.includes('company')) {
      category = 'Career';
    } else if (lower.includes('code') || lower.includes('rust') || lower.includes('tech') || lower.includes('stack') || lower.includes('database') || lower.includes('architecture') || lower.includes('infra')) {
      category = 'Engineering';
    } else if (lower.includes('invest') || lower.includes('stock') || lower.includes('equity') || lower.includes('buy') || lower.includes('condo') || lower.includes('house') || lower.includes('fund') || lower.includes('crypto')) {
      category = 'Investment';
    } else if (lower.includes('product') || lower.includes('feature') || lower.includes('launch') || lower.includes('user') || lower.includes('customer')) {
      category = 'Product';
    } else if (lower.includes('acquisition') || lower.includes('pivot') || lower.includes('partner') || lower.includes('strategy')) {
      category = 'Strategy';
    }

    const firstSentence = text.split(/[.\n!?]/)[0]?.trim() || 'Strategic Decision';
    const title = firstSentence.length > 70 ? firstSentence.slice(0, 68) + '...' : firstSentence;
    const context = text;
    const goals = `Maximize compounding leverage and resolve: ${title.toLowerCase()}`;
    const reasoning = text;

    const assumptions: ExtractedDecisionData['assumptions'] = [
      {
        text: category === 'Career'
          ? 'The new role provides substantially higher learning velocity and upside than the current baseline.'
          : category === 'Investment'
          ? 'The fundamental intrinsic value of the asset will endure through short-term market volatility.'
          : 'Core execution prerequisites will remain stable during the transition window.',
        confidence: 75,
        importance: 'critical',
        evidence: 'Initial discussions and preliminary assessment.'
      },
      {
        text: 'Downside risk is bounded and does not jeopardize personal financial runway.',
        confidence: 85,
        importance: 'high',
        evidence: 'Current liquidity reserves and downside buffers.'
      },
      {
        text: 'Progress can be measured with clear verifiable signal within 6 months.',
        confidence: 70,
        importance: 'medium',
        evidence: 'Established 6-month evaluation milestone.'
      }
    ];

    const alternatives: ExtractedDecisionData['alternatives'] = [
      {
        title: 'Maintain current status quo',
        description: 'Remain in the existing baseline arrangement without committing capital or changing trajectory.',
        rejectionReason: 'The status quo carries silent opportunity cost and compounding stagnation.'
      },
      {
        title: 'Defer decision by 90 days',
        description: 'Postpone action until more market data becomes available.',
        rejectionReason: 'Delay forfeits the current window of opportunity.'
      }
    ];

    const risks: ExtractedDecisionData['risks'] = [
      {
        description: 'Unexpected operational friction or coordination overhead slows initial velocity.',
        mitigation: 'Define strict 30-day checkpoint milestones to catch problems early.',
        isPreMortem: true
      },
      {
        description: 'External conditions or counterparty commitments shift unfavorably.',
        mitigation: 'Preserve independent optionality and avoid single-point dependencies.',
        isPreMortem: true
      }
    ];

    const targetDate = new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const predictions: ExtractedDecisionData['predictions'] = [
      {
        text: 'Within 6 months, this decision produces verifiable positive momentum over the baseline alternative.',
        confidence: 70,
        expectedDate: targetDate,
        expectedOutcome: 'Observable confirmation signal validating decision thesis.'
      }
    ];

    const followUpQuestions: string[] = [
      'What is the worst-case downside if this fails completely, and have you capped it?',
      'What single observable metric or event will prove this decision was right or wrong?',
      'What is the strongest objection a skeptical advisor would raise against your reasoning?'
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

  async generatePremortem(title: string, context: string, category: string) {
    return [
      {
        description: `Underestimating operational friction and coordination tax in ${category.toLowerCase()}.`,
        mitigation: 'Pad delivery timelines by 30% and define explicit weekly accountability cadences.'
      },
      {
        description: 'Sunk cost reluctance delays necessary course correction if early signals turn negative.',
        mitigation: 'Pre-commit to an explicit numerical review trigger before locking.'
      },
      {
        description: 'External macro or market conditions shift unexpectedly.',
        mitigation: 'Ensure viability does not depend on favorable external factors.'
      }
    ];
  }

  async answerPastSelf(
    snapshot: any,
    question: string,
    _history?: Array<{ role: string; content: string }>
  ): Promise<PastSelfAnswer> {
    const q = question.toLowerCase().trim();
    const lockDate = new Date(snapshot.lockedAt || snapshot.createdAt).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });

    // 1. Inquiries about Reasoning or Goals
    if (q.includes('why') || q.includes('reason') || q.includes('rationale') || q.includes('motive') || q.includes('goal')) {
      return {
        answer: `When you locked this decision on ${lockDate}, here is what you recorded:\n\n` +
          `**Your Stated Reasoning:**\n> "${snapshot.reasoning}"\n\n` +
          `**Your Stated Goals:**\n> "${snapshot.goals}"`,
        epistemicType: 'RECORDED',
        sources: [
          { label: 'RECORDED REASONING', quote: snapshot.reasoning },
          { label: 'RECORDED GOALS', quote: snapshot.goals }
        ],
        aiInterpretation: 'You prioritized long-term learning and upside over short-term certainty.'
      };
    }

    // 2. Inquiries about Worries, Risks, Pre-Mortem
    if (q.includes('worried') || q.includes('fear') || q.includes('risk') || q.includes('concern') || q.includes('fail') || q.includes('pre-mortem')) {
      if (snapshot.risks && snapshot.risks.length > 0) {
        const body = snapshot.risks.map((r: any) => {
          const desc = r.scenario || r.description || 'Unspecified risk scenario';
          return `• **${desc}**\n  *Mitigation recorded:* ${r.mitigation || 'None'}`;
        }).join('\n\n');

        return {
          answer: `Here are the exact failure modes you recorded before locking this decision:\n\n${body}`,
          epistemicType: 'RECORDED',
          sources: snapshot.risks.map((r: any, i: number) => {
            const desc = r.scenario || r.description || 'Unspecified risk scenario';
            return {
              label: `FAILURE SCENARIO #${i + 1}`,
              quote: `${desc} (Mitigation: ${r.mitigation || 'None'})`,
            };
          }),
          aiInterpretation: 'You were actively conscious of these specific vulnerabilities before pulling the trigger.'
        };
      }
    }

    // 3. Inquiries about Assumptions
    if (q.includes('assumption') || q.includes('believe') || q.includes('must be true') || q.includes('premise')) {
      if (snapshot.assumptions && snapshot.assumptions.length > 0) {
        const body = snapshot.assumptions.map((a: any) => {
          const stmt = a.statement || a.text || '';
          const conf = a.confidencePct ?? a.confidence ?? 70;
          return `• **${stmt}** (Confidence: ${conf}%, Importance: ${a.importance || 'medium'})${a.evidence ? `\n  *Evidence noted:* ${a.evidence}` : ''}`;
        }).join('\n\n');

        return {
          answer: `You recorded that the following assumptions must hold true for this decision to work:\n\n${body}`,
          epistemicType: 'RECORDED',
          sources: snapshot.assumptions.map((a: any, i: number) => ({
            label: `ASSUMPTION #${i + 1} (${a.confidencePct ?? a.confidence ?? 70}%)`,
            quote: a.statement || a.text || ''
          })),
          aiInterpretation: 'Critical weight was assigned to premises with high confidence.'
        };
      }
    }

    // 4. Inquiries about Alternatives
    if (q.includes('alternative') || q.includes('reject') || q.includes('option') || q.includes('other path')) {
      if (snapshot.alternatives && snapshot.alternatives.length > 0) {
        const body = snapshot.alternatives.map((alt: any) =>
          `• **${alt.title}**\n  *Why you rejected it:* "${alt.rejectionReason || alt.rejection_reason || ''}"`
        ).join('\n\n');

        return {
          answer: `You formally considered and rejected these alternative pathways:\n\n${body}`,
          epistemicType: 'RECORDED',
          sources: snapshot.alternatives.map((alt: any) => ({
            label: `REJECTED: ${alt.title.toUpperCase()}`,
            quote: alt.rejectionReason || alt.rejection_reason || ''
          }))
        };
      }
    }

    // 5. Inquiries about Predictions or Expectations
    if (q.includes('predict') || q.includes('expect') || q.includes('forecast') || q.includes('outcome')) {
      if (snapshot.predictions && snapshot.predictions.length > 0) {
        const body = snapshot.predictions.map((p: any) => {
          const stmt = p.statement || p.text || '';
          const conf = p.confidencePct ?? p.confidence ?? 70;
          return `• **${stmt}**\n  Confidence: ${conf}% · Target: ${p.expectedDate || p.expected_date}\n  *Expected Outcome:* ${p.expectedOutcome || p.expected_outcome}${p.actualOutcome ? `\n  *Actual Outcome:* ${p.actualOutcome}` : ''}`;
        }).join('\n\n');

        return {
          answer: `You made ${snapshot.predictions.length} explicit prediction(s) at lock time:\n\n${body}`,
          epistemicType: 'RECORDED',
          sources: snapshot.predictions.map((p: any, i: number) => ({
            label: `PREDICTION #${i + 1} (${p.confidencePct ?? p.confidence ?? 70}%)`,
            quote: p.statement || p.text || ''
          }))
        };
      }
    }

    // 6. Inquiries about Context
    if (q.includes('context') || q.includes('situation') || q.includes('where was i') || q.includes('background')) {
      return {
        answer: `Here was the circumstance and context you recorded when you committed to this decision:\n\n> "${snapshot.context}"`,
        epistemicType: 'RECORDED',
        sources: [{ label: 'RECORDED CONTEXT', quote: snapshot.context }]
      };
    }

    // 7. Strict UNKNOWN: Never invent unrecorded facts!
    return {
      answer: `I don't have that recorded in this decision log.\n\n` +
        `At the time Decision #${String(snapshot.number).padStart(3, '0')} was locked on ${lockDate}, you did not record any information regarding "${question}".\n\n` +
        `To preserve historical accuracy, I only reconstruct facts that were explicitly documented.`,
      epistemicType: 'UNKNOWN',
      sources: [],
      unknownNotice: 'Information was not documented at the moment of commitment.'
    };
  }

  async generateInsights(decisions: any[]): Promise<any[]> {
    const reviewed = decisions.filter(d => d.status === 'REVIEWED' || d.status === 'reviewed');
    if (reviewed.length < 2) return [];

    const insights: any[] = [];
    // Identify invalidated assumptions
    let invalidatedCount = 0;
    const invDecisionIds: string[] = [];
    reviewed.forEach(d => {
      if (Array.isArray(d.assumptions)) {
        d.assumptions.forEach((a: any) => {
          if (a.status === 'invalidated') {
            invalidatedCount++;
            if (!invDecisionIds.includes(d.id)) invDecisionIds.push(d.id);
          }
        });
      }
    });

    if (invalidatedCount > 0) {
      insights.push({
        id: 'ins-assumptions',
        category: 'Recurring Assumption',
        observation: 'Assumptions Dependent on External Timelines Show Higher Invalidation Rates',
        frequency: `${invalidatedCount} invalidated assumption(s) across reviewed decisions`,
        implication: 'When a decision hinges on macroeconomic moves or third-party execution, reality takes 1.5x longer than expected.',
        evidenceDecisionIds: invDecisionIds
      });
    }

    // Identify pre-mortem accuracy
    let materializedRisks = 0;
    const riskDecisionIds: string[] = [];
    reviewed.forEach(d => {
      if (Array.isArray(d.risks)) {
        d.risks.forEach((r: any) => {
          if (r.materialized === 1 || r.materialized === true) {
            materializedRisks++;
            if (!riskDecisionIds.includes(d.id)) riskDecisionIds.push(d.id);
          }
        });
      }
    });

    if (materializedRisks > 0) {
      insights.push({
        id: 'ins-risks',
        category: 'Risk Materialization',
        observation: 'Pre-Mortem Failure Scenarios Correctly Anticipated Real Hazards',
        frequency: `${materializedRisks} pre-mortem hazard(s) materialized in actual outcomes`,
        implication: 'Your pre-commitment pessimism is a high-signal discipline. Continue conducting pre-mortems before locking.',
        evidenceDecisionIds: riskDecisionIds
      });
    }

    return insights;
  }
}

let activeProvider: AIProvider | null = null;

export function getAIProvider(): AIProvider {
  if (activeProvider) return activeProvider;
  activeProvider = new LocalHeuristicProvider();
  return activeProvider;
}

export const ai = {
  extractDecision: (rawText: string) => getAIProvider().extractDecision(rawText),
  generatePremortem: (title: string, context: string, category: string) => getAIProvider().generatePremortem(title, context, category),
  answerPastSelf: (snapshot: any, question: string, history?: any[]) => getAIProvider().answerPastSelf(snapshot, question, history),
  generateInsights: (decisions: any[]) => getAIProvider().generateInsights(decisions),
};
