import crypto from 'node:crypto';
import { queryAll, queryOne, execute, transaction } from '@/lib/db';
import {
  Decision,
  Assumption,
  Alternative,
  Risk,
  Prediction,
  Outcome,
  TimelineEvent,
  DecisionStatus,
} from '@/lib/types';

function mapDbStatusToFrontend(dbStatus: string): DecisionStatus {
  const s = (dbStatus || '').toUpperCase();
  if (s === 'LOCKED') return 'locked';
  if (s === 'REVIEWED') return 'reviewed';
  return 'draft';
}

function mapFrontendStatusToDb(feStatus?: string): string {
  const s = (feStatus || '').toLowerCase();
  if (s === 'locked') return 'LOCKED';
  if (s === 'reviewed') return 'REVIEWED';
  return 'ACTIVE';
}

export function hydrateDecision(row: any): Decision {
  const decisionId = row.id;

  // Assumptions
  const assumptionRows = queryAll(
    `SELECT id, decision_id, text, confidence, importance, evidence, status, review_notes, created_at
     FROM assumptions WHERE decision_id = ? ORDER BY created_at ASC`,
    [decisionId]
  );
  const assumptions: Assumption[] = assumptionRows.map((a) => ({
    id: a.id,
    decisionId: a.decision_id,
    statement: a.text,
    confidencePct: a.confidence,
    importance: a.importance,
    evidence: a.evidence || '',
    status: a.status || 'untested',
    reviewNotes: a.review_notes || undefined,
  }));

  // Alternatives
  const altRows = queryAll(
    `SELECT id, decision_id, title, description, rejection_reason, created_at
     FROM alternatives WHERE decision_id = ? ORDER BY created_at ASC`,
    [decisionId]
  );
  const alternatives: Alternative[] = altRows.map((a) => ({
    id: a.id,
    decisionId: a.decision_id,
    title: a.title,
    description: a.description || '',
    rejectionReason: a.rejection_reason,
  }));

  // Risks
  const riskRows = queryAll(
    `SELECT id, decision_id, description, mitigation, severity, likelihood, is_pre_mortem, materialized, created_at
     FROM risks WHERE decision_id = ? ORDER BY created_at ASC`,
    [decisionId]
  );
  const risks: Risk[] = riskRows.map((r) => ({
    id: r.id,
    decisionId: r.decision_id,
    scenario: r.description,
    mitigation: r.mitigation || '',
    isPreMortemOrigin: Boolean(r.is_pre_mortem),
    materialized: r.materialized === null ? undefined : Boolean(r.materialized),
  }));

  // Predictions
  const predRows = queryAll(
    `SELECT id, decision_id, text, confidence, expected_date, expected_outcome, actual_outcome, was_correct, reviewed_at, created_at
     FROM predictions WHERE decision_id = ? ORDER BY created_at ASC`,
    [decisionId]
  );
  const predictions: Prediction[] = predRows.map((p) => ({
    id: p.id,
    decisionId: p.decision_id,
    statement: p.text,
    confidencePct: p.confidence,
    expectedDate: p.expected_date,
    expectedOutcome: p.expected_outcome,
    actualOutcome: p.actual_outcome || undefined,
    isCorrect: p.was_correct === null ? null : Boolean(p.was_correct),
  }));

  // Outcome
  const outcomeRow = queryOne(
    `SELECT id, decision_id, description, actual_result, unexpected_events, lessons,
            decision_quality_reflection, outcome_quality_assessment, prediction_accuracy_rate, created_at
     FROM outcomes WHERE decision_id = ?`,
    [decisionId]
  );
  let outcome: Outcome | undefined = undefined;
  if (outcomeRow) {
    outcome = {
      id: outcomeRow.id,
      decisionId: outcomeRow.decision_id,
      recordedAt: outcomeRow.created_at,
      actualOutcome: outcomeRow.actual_result,
      whatHappened: outcomeRow.description,
      unexpectedEvents: outcomeRow.unexpected_events || '',
      lessonsLearned: outcomeRow.lessons,
      decisionQualityReflection: outcomeRow.decision_quality_reflection || '',
      outcomeQualityAssessment: outcomeRow.outcome_quality_assessment,
      predictionAccuracyRate: outcomeRow.prediction_accuracy_rate || undefined,
    };
  }

  // Timeline events
  const timelineRows = queryAll(
    `SELECT id, decision_id, type, title, summary, date, created_at
     FROM timeline_events WHERE decision_id = ? ORDER BY date ASC, created_at ASC`,
    [decisionId]
  );
  const timeline: TimelineEvent[] = timelineRows.map((t) => ({
    id: t.id,
    decisionId: t.decision_id,
    date: t.date,
    type: t.type as any,
    title: t.title,
    summary: t.summary,
  }));

  let tags: string[] = [];
  try {
    tags = JSON.parse(row.tags_json || '[]');
  } catch {
    tags = [];
  }

  return {
    id: row.id,
    number: row.number,
    title: row.title,
    category: row.category,
    context: row.context,
    goals: row.description || '',
    reasoning: row.reasoning,
    status: mapDbStatusToFrontend(row.status),
    createdAt: row.created_at,
    lockedAt: row.locked_at || undefined,
    reviewDate: row.review_date,
    immutableHash: row.immutable_hash || undefined,
    tags,
    assumptions,
    alternatives,
    risks,
    predictions,
    outcome,
    timeline,
    isDemo: Boolean(row.is_demo),
  };
}

export function getDecisionsForUser(userId: string): Decision[] {
  const rows = queryAll(
    `SELECT * FROM decisions WHERE user_id = ? ORDER BY number DESC`,
    [userId]
  );
  return rows.map(hydrateDecision);
}

export function getDecisionByIdForUser(id: string, userId: string): Decision | null {
  const row = queryOne(
    `SELECT * FROM decisions WHERE (id = ? OR number = ?) AND user_id = ?`,
    [id, isNaN(Number(id)) ? -1 : Number(id), userId]
  );
  if (!row) return null;
  return hydrateDecision(row);
}

export function createDecisionForUser(userId: string, data: Partial<Decision>): Decision {
  return transaction(() => {
    // Determine next sequential number for user
    const maxRow = queryOne<{ max_num: number | null }>(
      `SELECT MAX(number) as max_num FROM decisions WHERE user_id = ?`,
      [userId]
    );
    const nextNum = (maxRow?.max_num || 0) + 1;
    const decId = crypto.randomUUID();
    const now = new Date().toISOString();
    const today = now.split('T')[0];
    const reviewDate =
      data.reviewDate ||
      new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const tagsJson = JSON.stringify(data.tags || []);
    const dbStatus = 'ACTIVE';

    execute(
      `INSERT INTO decisions (
        id, user_id, number, title, description, context, reasoning,
        status, category, decision_date, review_date, locked_at, immutable_hash,
        tags_json, is_demo, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        decId,
        userId,
        nextNum,
        data.title || 'Untitled Decision',
        data.goals || data.context || '',
        data.context || '',
        data.reasoning || '',
        dbStatus,
        data.category || 'Career',
        today,
        reviewDate,
        null,
        null,
        tagsJson,
        data.isDemo ? 1 : 0,
        now,
        now,
      ]
    );

    // Insert assumptions
    if (data.assumptions && data.assumptions.length > 0) {
      for (const asm of data.assumptions) {
        const asmId = asm.id || `asm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        execute(
          `INSERT INTO assumptions (id, decision_id, text, confidence, importance, evidence, status, review_notes, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            asmId,
            decId,
            asm.statement,
            asm.confidencePct,
            asm.importance || 'medium',
            asm.evidence || '',
            asm.status || 'untested',
            asm.reviewNotes || null,
            now,
          ]
        );
      }
    }

    // Insert alternatives
    if (data.alternatives && data.alternatives.length > 0) {
      for (const alt of data.alternatives) {
        const altId = alt.id || `alt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        execute(
          `INSERT INTO alternatives (id, decision_id, title, description, rejection_reason, created_at)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [altId, decId, alt.title, alt.description || '', alt.rejectionReason, now]
        );
      }
    }

    // Insert risks
    if (data.risks && data.risks.length > 0) {
      for (const risk of data.risks) {
        const riskId = risk.id || `rsk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        execute(
          `INSERT INTO risks (id, decision_id, description, mitigation, severity, likelihood, is_pre_mortem, materialized, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            riskId,
            decId,
            risk.scenario,
            risk.mitigation || '',
            'medium',
            'medium',
            risk.isPreMortemOrigin ? 1 : 0,
            risk.materialized === undefined ? null : risk.materialized ? 1 : 0,
            now,
          ]
        );
      }
    }

    // Insert predictions
    if (data.predictions && data.predictions.length > 0) {
      for (const pred of data.predictions) {
        const predId = pred.id || `prd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        execute(
          `INSERT INTO predictions (id, decision_id, text, confidence, expected_date, expected_outcome, actual_outcome, was_correct, reviewed_at, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            predId,
            decId,
            pred.statement,
            pred.confidencePct,
            pred.expectedDate || reviewDate,
            pred.expectedOutcome,
            pred.actualOutcome || null,
            pred.isCorrect === undefined || pred.isCorrect === null ? null : pred.isCorrect ? 1 : 0,
            null,
            now,
          ]
        );
      }
    }

    // Insert initial timeline event
    const eventId = crypto.randomUUID();
    execute(
      `INSERT INTO timeline_events (id, decision_id, type, title, summary, date, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [eventId, decId, 'created', 'Decision Recorded', 'Initial context, reasoning, and predictions registered.', today, now]
    );

    const createdRow = queryOne(`SELECT * FROM decisions WHERE id = ?`, [decId]);
    return hydrateDecision(createdRow);
  });
}

export function lockDecisionForUser(userId: string, id: string): Decision | null {
  const existing = getDecisionByIdForUser(id, userId);
  if (!existing) return null;
  if (existing.lockedAt || existing.status === 'locked' || existing.status === 'reviewed') return existing;

  const now = new Date().toISOString();
  const today = now.split('T')[0];

  // Cryptographic hash over frozen reasoning
  const payloadToHash = JSON.stringify({
    version: 2, id: existing.id, title: existing.title, category: existing.category,
    context: existing.context, goals: existing.goals, reasoning: existing.reasoning,
    reviewDate: existing.reviewDate, tags: existing.tags,
    assumptions: existing.assumptions.map(({id, statement, confidencePct, importance, evidence}) => ({id, statement, confidencePct, importance, evidence})),
    alternatives: existing.alternatives,
    risks: existing.risks.map(({id, scenario, mitigation, isPreMortemOrigin}) => ({id, scenario, mitigation, isPreMortemOrigin})),
    predictions: existing.predictions.map(({id, statement, confidencePct, expectedDate, expectedOutcome}) => ({id, statement, confidencePct, expectedDate, expectedOutcome})),
    timestamp: now,
  });
  const hash = `sha256:${crypto.createHash('sha256').update(payloadToHash).digest('hex')}`;

  transaction(() => {
    execute(
      `UPDATE decisions SET status = 'LOCKED', locked_at = ?, immutable_hash = ?, updated_at = ? WHERE id = ? AND user_id = ?`,
      [now, hash, now, existing.id, userId]
    );

    const eventId = crypto.randomUUID();
    execute(
      `INSERT INTO timeline_events (id, decision_id, type, title, summary, date, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [eventId, existing.id, 'locked', 'Convictions Frozen', `Reasoning sealed with cryptographic fingerprint ${hash.slice(0, 15)}...`, today, now]
    );
  });

  return getDecisionByIdForUser(existing.id, userId);
}

export function recordOutcomeForUser(
  userId: string,
  id: string,
  outcomeData: Omit<Outcome, 'id' | 'decisionId' | 'recordedAt'>,
  predictionResults?: Record<string, boolean>,
  assumptionResults?: Record<string, 'validated' | 'invalidated'>
): Decision | null {
  const existing = getDecisionByIdForUser(id, userId);
  if (!existing) return null;

  const now = new Date().toISOString();
  const today = now.split('T')[0];
  const outcomeId = crypto.randomUUID();

  // Calculate prediction accuracy rate
  let accuracyRate: number | undefined = undefined;
  if (predictionResults && Object.keys(predictionResults).length > 0) {
    const total = Object.keys(predictionResults).length;
    const correct = Object.values(predictionResults).filter(Boolean).length;
    accuracyRate = Math.round((correct / total) * 100);
  }

  transaction(() => {
    // 1. Insert or replace outcome
    execute(`DELETE FROM outcomes WHERE decision_id = ?`, [existing.id]);
    execute(
      `INSERT INTO outcomes (
        id, decision_id, description, actual_result, unexpected_events,
        lessons, decision_quality_reflection, outcome_quality_assessment,
        prediction_accuracy_rate, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        outcomeId,
        existing.id,
        outcomeData.whatHappened,
        outcomeData.actualOutcome,
        outcomeData.unexpectedEvents || '',
        outcomeData.lessonsLearned,
        outcomeData.decisionQualityReflection || '',
        outcomeData.outcomeQualityAssessment,
        accuracyRate ?? null,
        now,
        now,
      ]
    );

    // 2. Update decision status to REVIEWED
    execute(
      `UPDATE decisions SET status = 'REVIEWED', updated_at = ? WHERE id = ? AND user_id = ?`,
      [now, existing.id, userId]
    );

    // 3. Update predictions if supplied
    if (predictionResults) {
      for (const [predId, isCorrect] of Object.entries(predictionResults)) {
        execute(
          `UPDATE predictions SET was_correct = ?, reviewed_at = ? WHERE id = ? AND decision_id = ?`,
          [isCorrect ? 1 : 0, now, predId, existing.id]
        );
      }
    }

    // 4. Update assumptions if supplied
    if (assumptionResults) {
      for (const [asmId, status] of Object.entries(assumptionResults)) {
        execute(
          `UPDATE assumptions SET status = ? WHERE id = ? AND decision_id = ?`,
          [status, asmId, existing.id]
        );
      }
    }

    // 5. Add timeline event
    const eventId = crypto.randomUUID();
    execute(
      `INSERT INTO timeline_events (id, decision_id, type, title, summary, date, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        eventId,
        existing.id,
        'reviewed',
        'Retrospective Recorded',
        `Outcome classified as ${outcomeData.outcomeQualityAssessment}. Reflections and accuracy score recorded.`,
        today,
        now,
      ]
    );
  });

  return getDecisionByIdForUser(existing.id, userId);
}

export function deleteDecisionForUser(userId: string, id: string): boolean {
  const result = execute(`DELETE FROM decisions WHERE id = ? AND user_id = ?`, [id, userId]);
  return result.changes > 0;
}

export function archiveDecisionForUser(userId: string, id: string): Decision | null {
  const existing = getDecisionByIdForUser(id, userId);
  if (!existing) return null;

  const now = new Date().toISOString();
  execute(
    `UPDATE decisions SET status = 'ARCHIVED', updated_at = ? WHERE id = ? AND user_id = ?`,
    [now, existing.id, userId]
  );
  return getDecisionByIdForUser(existing.id, userId);
}

