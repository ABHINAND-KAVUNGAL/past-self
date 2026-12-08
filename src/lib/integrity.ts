import crypto from 'node:crypto';
import type { Decision } from '@/lib/types';

// Only prospective fields belong in the seal. Review results are excluded.
export function snapshot(d: Decision, timestamp: string) {
  const ordered = <T extends {id: string}>(items: T[]) => [...items].sort((a,b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  return {
    version: 3, id: d.id, title: d.title, category: d.category,
    context: d.context, goals: d.goals, reasoning: d.reasoning,
    reviewDate: d.reviewDate, tags: d.tags,
    assumptions: ordered(d.assumptions).map(({id, statement, confidencePct, importance, evidence}) => ({id, statement, confidencePct, importance, evidence})),
    alternatives: ordered(d.alternatives).map(({id, title, description, rejectionReason}) => ({id, title, description, rejectionReason})),
    risks: ordered(d.risks).map(({id, scenario, mitigation, isPreMortemOrigin}) => ({id, scenario, mitigation, isPreMortemOrigin})),
    predictions: ordered(d.predictions).map(({id, statement, confidencePct, expectedDate, expectedOutcome}) => ({id, statement, confidencePct, expectedDate, expectedOutcome})),
    timestamp,
  };
}
export function fingerprint(payload: ReturnType<typeof snapshot>) {
  return 'sha256:v3:' + crypto.createHash('sha256').update(JSON.stringify(payload), 'utf8').digest('hex');
}
export function verifyDecision(d: Decision) {
  if (!d.lockedAt || !d.immutableHash) return {status: 'unsealed' as const};
  if (!d.immutableHash.startsWith('sha256:v3:')) return {status: 'legacy_unverified' as const};
  const payload = snapshot(d, d.lockedAt);
  const computed = fingerprint(payload);
  return {status: computed === d.immutableHash ? 'verified' as const : 'mismatch' as const, computed, payload};
}
