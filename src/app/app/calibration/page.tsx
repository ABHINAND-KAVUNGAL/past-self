'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, AlertTriangle, Clock, ArrowUpRight } from 'lucide-react';
import { useDecisions } from '@/lib/store';
import { calculateCalibration } from '@/lib/ai-engine';
import CalibrationChart from '@/components/CalibrationChart';

export default function CalibrationPage() {
  const { decisions, isHydrated } = useDecisions();
  const [filter, setFilter] = useState<'all' | 'verified' | 'pending'>('all');

  if (!isHydrated) {
    return (
      <div className="py-24 text-center text-sm font-mono text-neutral-400">
        Computing calibration metrics...
      </div>
    );
  }

  const {
    hasSufficientData,
    buckets,
    brierScore,
    totalResolvedPredictions,
    totalPendingPredictions,
    overallAccuracyPct
  } = calculateCalibration(decisions);

  const allPredictions = decisions.flatMap((d) =>
    d.predictions.map((p) => ({
      ...p,
      decisionNumber: d.number,
      decisionTitle: d.title,
      decisionCategory: d.category
    }))
  );

  const filteredPredictions = allPredictions.filter((p) => {
    if (filter === 'verified') return p.isCorrect !== undefined && p.isCorrect !== null;
    if (filter === 'pending') return p.isCorrect === undefined || p.isCorrect === null;
    return true;
  });

  return (
    <div className="space-y-12 animate-fade-in pb-20">
      {/* Header */}
      <div className="space-y-3 pb-6 border-b border-neutral-200/60 dark:border-neutral-800/60">
        <div className="flex items-center space-x-2 text-xs font-mono text-neutral-400">
          <Link
            href="/app"
            className="flex items-center space-x-1.5 hover:text-neutral-900 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Dashboard</span>
          </Link>
          <span>•</span>
          <span>CALIBRATION</span>
        </div>

        <h1 className="display-title font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
          Prediction Calibration
        </h1>
        <p className="text-sm sm:text-base text-neutral-500 max-w-2xl leading-relaxed">
          Forensic calibration measures whether your declared probabilities correlate with reality. A calibrated forecaster sees events with 80% confidence happen approximately 80% of the time.
        </p>
      </div>

      {/* METRICS ROW */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="space-y-1">
          <span className="text-xs font-mono text-neutral-400 uppercase">Brier Score</span>
          <div className="text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
            {hasSufficientData ? brierScore : '—'}
          </div>
          <span className="text-xs text-neutral-400">
            {hasSufficientData ? 'Target: < 0.200' : 'Awaiting verified outcomes'}
          </span>
        </div>

        <div className="space-y-1">
          <span className="text-xs font-mono text-neutral-400 uppercase">Realization Rate</span>
          <div className="text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
            {hasSufficientData ? `${overallAccuracyPct}%` : '—'}
          </div>
          <span className="text-xs text-neutral-400">Across tested predictions</span>
        </div>

        <div className="space-y-1">
          <span className="text-xs font-mono text-neutral-400 uppercase">Tested Predictions</span>
          <div className="text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
            {totalResolvedPredictions}
          </div>
          <span className="text-xs text-neutral-400">{totalPendingPredictions} pending maturity</span>
        </div>

        <div className="space-y-1">
          <span className="text-xs font-mono text-neutral-400 uppercase">Total Forecasts</span>
          <div className="text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
            {allPredictions.length}
          </div>
          <span className="text-xs text-neutral-400">Across all records</span>
        </div>
      </div>

      {/* PRIMARY CALIBRATION CHART */}
      <CalibrationChart buckets={buckets} brierScore={brierScore} hasSufficientData={hasSufficientData} />

      {/* CONFIDENCE TIER BREAKDOWN */}
      <div className="space-y-4">
        <div>
          <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">Tier Analysis</span>
          <h3 className="text-lg font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
            Empirical Rate by Confidence Tier
          </h3>
        </div>

        <div className="overflow-x-auto rounded-3xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-[#121214] shadow-apple-sm">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-neutral-100 dark:border-neutral-800 text-neutral-400 uppercase">
                <th className="p-4 sm:p-5 font-medium">Stated Confidence</th>
                <th className="p-4 sm:p-5 font-medium">Sample in Tier</th>
                <th className="p-4 sm:p-5 font-medium">Actual Frequency</th>
                <th className="p-4 sm:p-5 font-medium">Assessment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/60">
              {buckets.map((b) => {
                const hasData = b.actualFrequencyPct !== null;
                const diff = hasData ? b.actualFrequencyPct! - b.midPoint : 0;
                const isDisciplined = Math.abs(diff) <= 15;
                const isOverconfident = diff < -15;

                return (
                  <tr key={b.bucketName} className="hover:bg-neutral-50 dark:hover:bg-neutral-900/40 transition-colors">
                    <td className="p-4 sm:p-5 font-semibold text-neutral-900 dark:text-neutral-100">
                      {b.bucketName}
                    </td>
                    <td className="p-4 sm:p-5 text-neutral-500">
                      {b.totalPredictions} recorded ({b.correctPredictions} verified true)
                    </td>
                    <td className="p-4 sm:p-5 font-semibold text-neutral-900 dark:text-neutral-100">
                      {hasData ? `${b.actualFrequencyPct}%` : '—'}
                    </td>
                    <td className="p-4 sm:p-5">
                      {!hasData ? (
                        <span className="text-neutral-400">No resolved predictions</span>
                      ) : isDisciplined ? (
                        <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                          Calibrated ({diff >= 0 ? `+${diff}%` : `${diff}%`})
                        </span>
                      ) : isOverconfident ? (
                        <span className="text-rose-600 dark:text-rose-400 font-medium">
                          Optimism Bias ({diff}%)
                        </span>
                      ) : (
                        <span className="text-blue-600 dark:text-blue-400 font-medium">
                          Underconfident (+{diff}%)
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ALL PREDICTIONS LEDGER */}
      <div className="space-y-4 pt-4 border-t border-neutral-200/60 dark:border-neutral-800/60">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">Forecasting Ledger</span>
            <h3 className="text-lg font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
              All Quantified Predictions ({allPredictions.length})
            </h3>
          </div>

          <div className="flex items-center space-x-1 p-1 bg-neutral-100 dark:bg-neutral-900 rounded-full border border-neutral-200/60 dark:border-neutral-800 text-xs self-start">
            {[
              { key: 'all', label: 'All' },
              { key: 'verified', label: 'Verified' },
              { key: 'pending', label: 'Pending' }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key as any)}
                className={`px-3 py-1 rounded-full font-medium transition-all ${
                  filter === tab.key
                    ? 'bg-white dark:bg-black text-neutral-900 dark:text-neutral-100 shadow-sm'
                    : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredPredictions.length === 0 ? (
          <div className="py-12 text-center rounded-2xl bg-neutral-50 dark:bg-neutral-900/30 border border-dashed border-neutral-200 dark:border-neutral-800 text-xs text-neutral-400 font-mono">
            No predictions match the selected filter.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredPredictions.map((p) => (
              <div
                key={p.id}
                className="p-5 rounded-3xl bg-white dark:bg-[#121214] border border-neutral-200/80 dark:border-neutral-800 shadow-apple-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 max-w-xl">
                  <div className="flex items-center space-x-2 text-xs font-mono text-neutral-400">
                    <Link
                      href={`/app/decisions/${p.decisionId}`}
                      className="hover:underline text-neutral-700 dark:text-neutral-300 font-semibold"
                    >
                      DECISION #{String(p.decisionNumber).padStart(3, '0')}
                    </Link>
                    <span>•</span>
                    <span>{p.confidencePct}% Confidence</span>
                    <span>•</span>
                    <span>Target: {p.expectedDate}</span>
                  </div>

                  <h4 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                    {p.statement}
                  </h4>

                  {p.actualOutcome && (
                    <p className="text-xs text-neutral-500 font-serif italic">
                      Actual: &ldquo;{p.actualOutcome}&rdquo;
                    </p>
                  )}
                </div>

                <div className="shrink-0 flex items-center space-x-3">
                  {p.isCorrect === true ? (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-mono bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                      Verified True
                    </span>
                  ) : p.isCorrect === false ? (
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

                  <Link
                    href={`/app/decisions/${p.decisionId}`}
                    className="p-1.5 text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
