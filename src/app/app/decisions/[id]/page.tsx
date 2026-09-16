'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Lock,
  Sparkles,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ShieldCheck,
  Plus
} from 'lucide-react';
import { useDecisions } from '@/lib/store';
import DecisionTimeline from '@/components/DecisionTimeline';
import AskPastSelfModal from '@/components/AskPastSelfModal';
import DecisionQualityMatrix from '@/components/DecisionQualityMatrix';

export default function DecisionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { decisions, getDecisionById, addTimelineEvent, isHydrated } = useDecisions();
  const [isPastSelfOpen, setIsPastSelfOpen] = useState(false);
  const [updateNote, setUpdateNote] = useState('');
  const [showAddNote, setShowAddNote] = useState(false);

  if (!isHydrated) {
    return (
      <div className="py-24 text-center text-sm font-mono text-neutral-400">
        Retrieving immutable ledger...
      </div>
    );
  }

  const decision = getDecisionById(params.id as string);

  if (!decision) {
    return (
      <div className="max-w-2xl mx-auto py-24 text-center space-y-4">
        <h2 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
          Decision Record Not Found
        </h2>
        <p className="text-sm text-neutral-500">
          The requested record does not exist or may have been cleared.
        </p>
        <Link href="/dashboard" className="apple-button-secondary text-xs">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const isReviewed = decision.status === 'reviewed';
  const lockDateStr = new Date(decision.lockedAt || decision.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  const handleSaveUpdateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!updateNote.trim()) return;
    addTimelineEvent(decision.id, 'Milestone Update Recorded', updateNote.trim());
    setUpdateNote('');
    setShowAddNote(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-fade-in pb-20">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between text-xs font-mono text-neutral-400">
        <Link
          href="/dashboard"
          className="flex items-center space-x-1.5 hover:text-neutral-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>All Decisions</span>
        </Link>

        <div className="flex items-center space-x-2">
          <span>DECISION #{String(decision.number).padStart(3, '0')}</span>
          <span>•</span>
          <span className="uppercase">{decision.category}</span>
        </div>
      </div>

      {/* Demo notice if sample */}
      {decision.isDemo && (
        <div className="p-3.5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-800/40 text-xs text-amber-800 dark:text-amber-400 font-mono flex items-center justify-between">
          <span>SAMPLE RECORD · PROVIDED FOR PRODUCT DEMONSTRATION</span>
          <span className="text-[10px] uppercase font-semibold">Not Your Personal Data</span>
        </div>
      )}

      {/* Sealed Banner */}
      <div className="p-5 rounded-2xl bg-neutral-100/70 dark:bg-neutral-900/50 border border-neutral-200/70 dark:border-neutral-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-0.5">
          <div className="flex items-center space-x-2 text-xs font-mono text-neutral-800 dark:text-neutral-200 font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>RECORD LOCKED &amp; IMMUTABLE</span>
          </div>
          <p className="text-[11px] font-mono text-neutral-400 truncate max-w-lg">
            {decision.immutableHash || 'sha256:7f92a1c0d481b9e8432ef100a9438914b1e532a240d6c8f90248e35f99231aa4'}
          </p>
        </div>

        <div className="text-xs font-mono text-neutral-500">
          Recorded {lockDateStr}
        </div>
      </div>

      {/* Main Title & Action Bar */}
      <div className="space-y-6">
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 leading-snug">
          {decision.title}
        </h1>

        {/* Primary Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setIsPastSelfOpen(true)}
            className="apple-button-primary text-sm py-2.5 px-6 flex items-center space-x-2"
          >
            <Sparkles className="w-4 h-4 text-neutral-300" />
            <span>Ask Your Past Self</span>
          </button>

          {!isReviewed ? (
            <Link
              href={`/decisions/${decision.id}/review`}
              className="apple-button-secondary text-sm py-2.5 px-5 flex items-center space-x-2"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Record Outcome Review</span>
            </Link>
          ) : (
            <div className="inline-flex items-center px-4 py-2 rounded-full text-xs font-mono bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
              <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
              <span>Outcome Reviewed on {new Date(decision.outcome!.recordedAt).toLocaleDateString()}</span>
            </div>
          )}

          <button
            onClick={() => setShowAddNote(!showAddNote)}
            className="apple-button-secondary text-xs py-2 px-3.5 flex items-center space-x-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Note</span>
          </button>
        </div>

        {/* Add Note Drawer */}
        {showAddNote && (
          <form
            onSubmit={handleSaveUpdateNote}
            className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-3"
          >
            <label className="text-xs font-mono text-neutral-400 block">Milestone / Update Note</label>
            <textarea
              rows={2}
              value={updateNote}
              onChange={(e) => setUpdateNote(e.target.value)}
              placeholder="Record a factual observation or update related to this decision..."
              className="w-full p-3 rounded-xl bg-neutral-50 dark:bg-black border border-neutral-200 dark:border-neutral-800 text-xs text-neutral-800 dark:text-neutral-200 focus:outline-none"
            />
            <div className="flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setShowAddNote(false)}
                className="text-xs text-neutral-400 hover:text-neutral-600 px-3 py-1"
              >
                Cancel
              </button>
              <button type="submit" className="apple-button-primary text-xs py-1.5 px-4">
                Save Note
              </button>
            </div>
          </form>
        )}
      </div>

      {/* RECORDED REASONING */}
      <div className="space-y-4 pt-4 border-t border-neutral-200/60 dark:border-neutral-800/60">
        <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">
          Recorded Reasoning at Time of Commitment
        </span>
        <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#121214] border border-neutral-200/80 dark:border-neutral-800 shadow-apple-sm space-y-4">
          <p className="text-base sm:text-lg font-serif italic text-neutral-800 dark:text-neutral-200 leading-relaxed">
            &ldquo;{decision.reasoning}&rdquo;
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-neutral-100 dark:border-neutral-800 text-xs">
            <div>
              <span className="font-mono text-neutral-400 uppercase block mb-1">Context</span>
              <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">{decision.context}</p>
            </div>
            <div>
              <span className="font-mono text-neutral-400 uppercase block mb-1">Goals</span>
              <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">{decision.goals}</p>
            </div>
          </div>
        </div>
      </div>

      {/* OUTCOME RETROSPECTIVE (IF REVIEWED) */}
      {isReviewed && decision.outcome && (
        <div className="space-y-6 pt-6 border-t border-neutral-200/60 dark:border-neutral-800/60">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                Retrospective Evaluation
              </span>
              <h3 className="text-xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
                Outcome Review &amp; Reality Check
              </h3>
            </div>
            <div className="text-xs font-mono text-neutral-400">
              Assessed: <span className="capitalize font-medium text-neutral-900 dark:text-neutral-100">{decision.outcome.outcomeQualityAssessment}</span>
            </div>
          </div>

          <div className="p-6 sm:p-8 rounded-3xl bg-neutral-100/60 dark:bg-neutral-900/50 border border-neutral-200/80 dark:border-neutral-800 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">
                  EXPECTED (WHAT YOU BELIEVED)
                </span>
                <p className="text-sm text-neutral-600 dark:text-neutral-300 font-serif italic leading-relaxed">
                  &ldquo;{decision.goals}&rdquo;
                </p>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                  ACTUAL (WHAT HAPPENED)
                </span>
                <p className="text-sm text-neutral-800 dark:text-neutral-200 leading-relaxed">
                  {decision.outcome.actualOutcome}
                </p>
              </div>
            </div>

            <div className="pt-6 border-t border-neutral-200/60 dark:border-neutral-800/80 space-y-4 text-xs">
              <div>
                <span className="font-mono text-neutral-400 uppercase block mb-1">Unexpected Events</span>
                <p className="text-neutral-600 dark:text-neutral-300">{decision.outcome.unexpectedEvents || 'None recorded'}</p>
              </div>
              <div>
                <span className="font-mono text-neutral-400 uppercase block mb-1">Core Lessons Learned</span>
                <p className="text-neutral-900 dark:text-neutral-100 font-medium">{decision.outcome.lessonsLearned}</p>
              </div>
              <div>
                <span className="font-mono text-neutral-400 uppercase block mb-1">Process Quality Reflection</span>
                <p className="text-neutral-600 dark:text-neutral-400">{decision.outcome.decisionQualityReflection}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ASSUMPTIONS */}
      <div className="space-y-4 pt-4 border-t border-neutral-200/60 dark:border-neutral-800/60">
        <div>
          <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">Premises</span>
          <h3 className="text-lg font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
            What Must Be True ({decision.assumptions.length})
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {decision.assumptions.map((asm) => (
            <div
              key={asm.id}
              className="p-5 rounded-3xl bg-white dark:bg-[#121214] border border-neutral-200/80 dark:border-neutral-800 shadow-apple-sm space-y-2 flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono text-neutral-400">
                  <span className="capitalize">{asm.importance} Importance</span>
                  <span>{asm.confidencePct}% Conf.</span>
                </div>
                <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100 leading-snug">
                  {asm.statement}
                </p>
                {asm.evidence && (
                  <p className="text-xs text-neutral-500 italic">
                    Evidence: &ldquo;{asm.evidence}&rdquo;
                  </p>
                )}
              </div>

              {asm.status !== 'untested' && (
                <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800/80 text-[11px] font-mono">
                  <span className={asm.status === 'validated' ? 'text-emerald-600 dark:text-emerald-400 font-medium' : 'text-rose-600 dark:text-rose-400 font-medium'}>
                    ● Status: {asm.status.toUpperCase()}
                  </span>
                  {asm.reviewNotes && (
                    <p className="text-neutral-400 mt-0.5">{asm.reviewNotes}</p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ALTERNATIVES & PRE-MORTEM */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-neutral-200/60 dark:border-neutral-800/60">
        {/* Alternatives */}
        <div className="space-y-4">
          <div>
            <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">Opportunity Cost</span>
            <h3 className="text-lg font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
              Alternatives Rejected ({decision.alternatives.length})
            </h3>
          </div>

          <div className="space-y-3">
            {decision.alternatives.map((alt) => (
              <div
                key={alt.id}
                className="p-5 rounded-2xl bg-white dark:bg-[#121214] border border-neutral-200/80 dark:border-neutral-800 shadow-apple-sm space-y-2"
              >
                <h4 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                  {alt.title}
                </h4>
                <div className="text-xs text-neutral-500 space-y-1">
                  <p className="font-mono text-[11px] text-neutral-400">Why Rejected:</p>
                  <p className="italic">&ldquo;{alt.rejectionReason}&rdquo;</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pre-Mortem */}
        <div className="space-y-4">
          <div>
            <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">Pre-Mortem Analysis</span>
            <h3 className="text-lg font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
              Failure Modes Identified ({decision.risks.length})
            </h3>
          </div>

          <div className="space-y-3">
            {decision.risks.map((risk) => (
              <div
                key={risk.id}
                className="p-5 rounded-2xl bg-white dark:bg-[#121214] border border-neutral-200/80 dark:border-neutral-800 shadow-apple-sm space-y-2"
              >
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-rose-600 dark:text-rose-400 font-semibold">Pre-Mortem Hypothesis</span>
                  {risk.materialized !== undefined && (
                    <span className={risk.materialized ? 'text-amber-600' : 'text-emerald-600'}>
                      {risk.materialized ? 'Materialized' : 'Did Not Materialize'}
                    </span>
                  )}
                </div>
                <h4 className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                  {risk.scenario}
                </h4>
                <div className="text-xs text-neutral-500 pt-1 border-t border-neutral-100 dark:border-neutral-800/60">
                  <span className="font-mono text-[10px] text-neutral-400">Mitigation: </span>
                  <span>{risk.mitigation}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* PREDICTIONS */}
      <div className="space-y-4 pt-4 border-t border-neutral-200/60 dark:border-neutral-800/60">
        <div>
          <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">Quantified Foresight</span>
          <h3 className="text-lg font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
            Predictions Locked ({decision.predictions.length})
          </h3>
        </div>

        <div className="space-y-3">
          {decision.predictions.map((prd) => (
            <div
              key={prd.id}
              className="p-5 rounded-3xl bg-white dark:bg-[#121214] border border-neutral-200/80 dark:border-neutral-800 shadow-apple-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1 max-w-xl">
                <div className="flex items-center space-x-3 text-xs font-mono text-neutral-400">
                  <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                    {prd.confidencePct}% Probability
                  </span>
                  <span>•</span>
                  <span>Target Date: {prd.expectedDate}</span>
                </div>
                <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                  {prd.statement}
                </p>
                {prd.actualOutcome && (
                  <p className="text-xs text-neutral-500 font-serif italic pt-1">
                    Actual: &ldquo;{prd.actualOutcome}&rdquo;
                  </p>
                )}
              </div>

              <div className="shrink-0">
                {prd.isCorrect === true ? (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-mono bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                    Verified True
                  </span>
                ) : prd.isCorrect === false ? (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-mono bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800">
                    <AlertTriangle className="w-3.5 h-3.5 mr-1" />
                    Verified False
                  </span>
                ) : (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-mono bg-neutral-100 dark:bg-neutral-800 text-neutral-500">
                    <Clock className="w-3.5 h-3.5 mr-1" />
                    Pending Maturity
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CHRONOLOGICAL TIMELINE */}
      <div className="space-y-6 pt-4 border-t border-neutral-200/60 dark:border-neutral-800/60">
        <div>
          <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">Chronology</span>
          <h3 className="text-lg font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
            Decision Timeline
          </h3>
        </div>

        <DecisionTimeline events={decision.timeline} />
      </div>

      {/* EPISTEMIC MATRIX */}
      <div className="pt-8 border-t border-neutral-200/60 dark:border-neutral-800/60">
        <DecisionQualityMatrix />
      </div>

      {/* Signature "Ask Past Self" Modal */}
      <AskPastSelfModal
        decision={decision}
        isOpen={isPastSelfOpen}
        onClose={() => setIsPastSelfOpen(false)}
      />
    </div>
  );
}
