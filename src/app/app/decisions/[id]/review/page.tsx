'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, AlertTriangle, HelpCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import { useDecisions } from '@/lib/store';
import { OutcomeQuality } from '@/lib/types';
import DecisionQualityMatrix from '@/components/DecisionQualityMatrix';

export default function OutcomeReviewPage() {
  const params = useParams();
  const router = useRouter();
  const { getDecisionById, recordOutcome, isHydrated } = useDecisions();

  const decision = getDecisionById(params.id as string);

  // Form states
  const [actualOutcome, setActualOutcome] = useState('');
  const [whatHappened, setWhatHappened] = useState('');
  const [unexpectedEvents, setUnexpectedEvents] = useState('');
  const [lessonsLearned, setLessonsLearned] = useState('');
  const [decisionQualityReflection, setDecisionQualityReflection] = useState('');
  const [outcomeQualityAssessment, setOutcomeQualityAssessment] = useState<OutcomeQuality>('favorable');

  // Prediction evaluations map: predictionId -> boolean (true / false)
  const [predictionResults, setPredictionResults] = useState<Record<string, boolean>>({});

  // Assumption evaluations map: assumptionId -> 'validated' | 'invalidated'
  const [assumptionResults, setAssumptionResults] = useState<Record<string, 'validated' | 'invalidated'>>({});

  if (!isHydrated || !decision) {
    return (
      <div className="py-24 text-center text-sm font-mono text-neutral-400">
        Loading decision snapshot...
      </div>
    );
  }

  const handleTogglePrediction = (predId: string, isCorrect: boolean) => {
    setPredictionResults(prev => ({ ...prev, [predId]: isCorrect }));
  };

  const handleToggleAssumption = (asmId: string, status: 'validated' | 'invalidated') => {
    setAssumptionResults(prev => ({ ...prev, [asmId]: status }));
  };

  const [isSubmitting, setIsSubmitting] = useState(false);
  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!actualOutcome.trim() || !lessonsLearned.trim()) {
      alert('Please provide at least the Actual Outcome summary and Lessons Learned.');
      return;
    }

    setIsSubmitting(true);
    recordOutcome(
      decision.id,
      {
        actualOutcome: actualOutcome.trim(),
        whatHappened: whatHappened.trim(),
        unexpectedEvents: unexpectedEvents.trim(),
        lessonsLearned: lessonsLearned.trim(),
        decisionQualityReflection: decisionQualityReflection.trim() || 'Process was evaluated without hindsight bias.',
        outcomeQualityAssessment
      },
      predictionResults,
      assumptionResults
    );

    setTimeout(() => {
      setIsSubmitting(false);
      router.push(`/decisions/${decision.id}`);
    }, 400);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-12 animate-fade-in pb-20">
      {/* Navigation */}
      <div className="flex items-center justify-between text-xs font-mono text-neutral-400">
        <Link
          href={`/app/decisions/${decision.id}`}
          className="flex items-center space-x-1.5 hover:text-neutral-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Record</span>
        </Link>
        <span>OUTCOME REVIEW PROTOCOL · DECISION #{String(decision.number).padStart(3, '0')}</span>
      </div>

      {/* Header */}
      <div className="space-y-3">
        <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">
          Retrospective Calibration
        </span>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
          Record Outcome: {decision.title}
        </h1>
        <p className="text-sm text-neutral-500 leading-relaxed max-w-2xl">
          Evaluate what happened honestly. Remember: our goal is not self-congratulation or self-flagellation, but eliminating hindsight bias and refining judgment.
        </p>
      </div>

      {/* EXPECTED VS ACTUAL */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#121214] border border-neutral-200/80 dark:border-neutral-800 shadow-apple-sm space-y-6">
        <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-3">
          <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">
            EXPECTED VS ACTUAL
          </span>
          <span className="text-xs font-mono text-neutral-400">
            Locked on {new Date(decision.lockedAt || decision.createdAt).toLocaleDateString()}
          </span>
        </div>

        {/* Expected side */}
        <div className="space-y-2">
          <span className="text-xs font-mono text-neutral-500 uppercase">
            What You Believed (Immutable Record)
          </span>
          <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-200/60 dark:border-neutral-800 space-y-2">
            <p className="text-sm font-serif italic text-neutral-700 dark:text-neutral-300">
              &ldquo;{decision.reasoning}&rdquo;
            </p>
            <div className="text-xs text-neutral-400 pt-1">
              Goals: {decision.goals}
            </div>
          </div>
        </div>

        {/* Actual inputs */}
        <div className="space-y-4 pt-2">
          <div>
            <label className="text-xs font-mono text-neutral-700 dark:text-neutral-300 block mb-1.5 uppercase font-medium">
              Actual Outcome Summary *
            </label>
            <input
              type="text"
              value={actualOutcome}
              onChange={(e) => setActualOutcome(e.target.value)}
              placeholder="Concise summary: What happened after you committed to this choice?"
              className="w-full p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-sm text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-neutral-400"
              required
            />
          </div>

          <div>
            <label className="text-xs font-mono text-neutral-700 dark:text-neutral-300 block mb-1.5 uppercase font-medium">
              What Happened in Detail
            </label>
            <textarea
              rows={3}
              value={whatHappened}
              onChange={(e) => setWhatHappened(e.target.value)}
              placeholder="Describe the sequence of events and how execution unfolded..."
              className="w-full p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-sm text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-neutral-400"
            />
          </div>
        </div>
      </div>

      {/* VERIFY PREDICTIONS */}
      <div className="space-y-4">
        <div>
          <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">Calibration Test</span>
          <h3 className="text-lg font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
            Which Predictions Were Correct?
          </h3>
          <p className="text-xs text-neutral-500">
            Did the specific forecasts you made actually materialize as expected?
          </p>
        </div>

        <div className="space-y-3">
          {decision.predictions.map((prd) => {
            const currentVal = predictionResults[prd.id];
            return (
              <div
                key={prd.id}
                className="p-5 rounded-3xl bg-white dark:bg-[#121214] border border-neutral-200/80 dark:border-neutral-800 shadow-apple-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1 max-w-lg">
                  <div className="text-xs font-mono text-neutral-400">
                    Confidence: {prd.confidencePct}% · Target: {prd.expectedDate}
                  </div>
                  <h4 className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                    {prd.statement}
                  </h4>
                  <p className="text-xs text-neutral-500">
                    Expected: {prd.expectedOutcome}
                  </p>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleTogglePrediction(prd.id, true)}
                    className={`px-3 py-1.5 rounded-full text-xs font-mono border transition-all ${
                      currentVal === true
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-300 dark:border-emerald-700 font-semibold'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 border-transparent hover:border-neutral-300'
                    }`}
                  >
                    Correct
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTogglePrediction(prd.id, false)}
                    className={`px-3 py-1.5 rounded-full text-xs font-mono border transition-all ${
                      currentVal === false
                        ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-300 dark:border-rose-700 font-semibold'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 border-transparent hover:border-neutral-300'
                    }`}
                  >
                    Incorrect
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* VERIFY ASSUMPTIONS */}
      <div className="space-y-4">
        <div>
          <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">Premise Check</span>
          <h3 className="text-lg font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
            Which Assumptions Were Wrong?
          </h3>
          <p className="text-xs text-neutral-500">
            Which baseline assumptions held true, and which were invalidated by reality?
          </p>
        </div>

        <div className="space-y-3">
          {decision.assumptions.map((asm) => {
            const currentStatus = assumptionResults[asm.id];
            return (
              <div
                key={asm.id}
                className="p-5 rounded-3xl bg-white dark:bg-[#121214] border border-neutral-200/80 dark:border-neutral-800 shadow-apple-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1 max-w-lg">
                  <div className="text-xs font-mono text-neutral-400">
                    Confidence: {asm.confidencePct}% · {asm.importance} Importance
                  </div>
                  <h4 className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                    {asm.statement}
                  </h4>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleAssumption(asm.id, 'validated')}
                    className={`px-3 py-1.5 rounded-full text-xs font-mono border transition-all ${
                      currentStatus === 'validated'
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-300 dark:border-emerald-700 font-semibold'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 border-transparent hover:border-neutral-300'
                    }`}
                  >
                    Held True
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleAssumption(asm.id, 'invalidated')}
                    className={`px-3 py-1.5 rounded-full text-xs font-mono border transition-all ${
                      currentStatus === 'invalidated'
                        ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-300 dark:border-rose-700 font-semibold'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 border-transparent hover:border-neutral-300'
                    }`}
                  >
                    Proved Wrong
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* UNEXPECTED EVENTS & LESSONS */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#121214] border border-neutral-200/80 dark:border-neutral-800 shadow-apple-sm space-y-6">
        <div>
          <label className="text-xs font-mono text-neutral-700 dark:text-neutral-300 block mb-1.5 uppercase font-medium">
            Unexpected Events &amp; Macro Surprises
          </label>
          <textarea
            rows={2}
            value={unexpectedEvents}
            onChange={(e) => setUnexpectedEvents(e.target.value)}
            placeholder="What occurred that was outside your original model or pre-mortem?"
            className="w-full p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-sm text-neutral-900 dark:text-neutral-100 focus:outline-none"
          />
        </div>

        <div>
          <label className="text-xs font-mono text-neutral-700 dark:text-neutral-300 block mb-1.5 uppercase font-medium">
            Lessons Learned *
          </label>
          <textarea
            rows={3}
            value={lessonsLearned}
            onChange={(e) => setLessonsLearned(e.target.value)}
            placeholder="What core principle or mental model will you carry forward to future decisions?"
            className="w-full p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-sm text-neutral-900 dark:text-neutral-100 focus:outline-none"
            required
          />
        </div>

        <div>
          <label className="text-xs font-mono text-neutral-700 dark:text-neutral-300 block mb-1.5 uppercase font-medium">
            Decision Quality Reflection (Separating Process from Outcome)
          </label>
          <textarea
            rows={2}
            value={decisionQualityReflection}
            onChange={(e) => setDecisionQualityReflection(e.target.value)}
            placeholder="Regardless of whether the outcome was lucky or unlucky, was your decision process sound?"
            className="w-full p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-sm text-neutral-900 dark:text-neutral-100 focus:outline-none"
          />
        </div>

        {/* Outcome Assessment Radio */}
        <div>
          <label className="text-xs font-mono text-neutral-700 dark:text-neutral-300 block mb-2 uppercase font-medium">
            Overall Outcome Assessment
          </label>
          <div className="flex items-center space-x-3 text-xs font-mono">
            {[
              { val: 'favorable', label: 'Favorable Outcome' },
              { val: 'mixed', label: 'Mixed / Neutral' },
              { val: 'unfavorable', label: 'Unfavorable Outcome' }
            ].map((opt) => (
              <label
                key={opt.val}
                className={`px-3.5 py-2 rounded-xl border cursor-pointer transition-all ${
                  outcomeQualityAssessment === opt.val
                    ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 border-neutral-900 dark:border-white font-medium'
                    : 'bg-neutral-50 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-300 border-neutral-200 dark:border-neutral-800'
                }`}
              >
                <input
                  type="radio"
                  name="outcomeAssessment"
                  value={opt.val}
                  checked={outcomeQualityAssessment === opt.val}
                  onChange={() => setOutcomeQualityAssessment(opt.val as OutcomeQuality)}
                  className="hidden"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* EPISTEMIC MATRIX REMINDER */}
      <DecisionQualityMatrix />

      {/* Submit Button */}
      <div className="pt-4 flex justify-end">
        <button
          onClick={handleSubmitReview}
          disabled={isSubmitting || !actualOutcome.trim() || !lessonsLearned.trim()}
          className="apple-button-primary text-sm py-3.5 px-8 flex items-center space-x-2"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>{isSubmitting ? 'Recording Retrospective...' : 'Save Outcome Review'}</span>
        </button>
      </div>
    </div>
  );
}
