import type { Decision } from '@/lib/types';
export function analyzeDecision(d: Decision) {
  const checks = [
    {id:'evidence', question:'What evidence would falsify your strongest assumption?', items:d.assumptions.filter(a=>!a.evidence?.trim()).map(a=>a.statement)},
    {id:'alternatives', question:'What would make a rejected alternative preferable?', items:d.alternatives.map(a=>a.title)},
    {id:'downside', question:'What is your exit trigger if a risk materializes?', items:d.risks.filter(r=>!r.mitigation?.trim()).map(r=>r.scenario)},
    {id:'forecast', question:'How will you independently verify the outcome?', items:d.predictions.filter(p=>!p.expectedOutcome?.trim() || !p.expectedDate).map(p=>p.statement)},
  ];
  return {kind:'AI_INTERPRETATION', method:'deterministic-review-v1', checks,
    counterfactuals:d.alternatives.map(a=>({alternative:a.title, recordedRejection:a.rejectionReason, question:'Which observable change would reverse this rejection?'})),
    highConfidenceWithoutEvidence:d.assumptions.filter(a=>a.confidencePct>=80 && !a.evidence?.trim()).length,
    missingSections:['assumptions','alternatives','risks','predictions'].filter(k=>!d[k as 'assumptions'|'alternatives'|'risks'|'predictions'].length)};
}
