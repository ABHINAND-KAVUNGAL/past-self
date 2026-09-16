'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, ShieldCheck, Scale, AlertCircle } from 'lucide-react';
import { useDecisions } from '@/lib/store';
import DecisionQualityMatrix from '@/components/DecisionQualityMatrix';

export default function PatternsPage() {
  const { decisions, patterns, isHydrated } = useDecisions();

  if (!isHydrated) {
    return (
      <div className="py-24 text-center text-sm font-mono text-neutral-400">
        Synthesizing decision DNA...
      </div>
    );
  }

  const reviewedCount = decisions.filter(d => d.status === 'reviewed').length;

  // Domain breakdown
  const categoryCounts: Record<string, number> = {};
  decisions.forEach(d => {
    categoryCounts[d.category] = (categoryCounts[d.category] || 0) + 1;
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
          <span>EMPIRICAL SYNTHESIS</span>
        </div>

        <h1 className="display-title font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
          Decision DNA
        </h1>
        <p className="text-sm sm:text-base text-neutral-500 max-w-2xl leading-relaxed">
          Derived strictly from your immutable historical records. These observations identify cognitive habits, premise vulnerabilities, and forecasting heuristics without psychological diagnosis.
        </p>
      </div>

      {/* CONTEXT DISTRIBUTION */}
      {decisions.length > 0 ? (
        <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#121214] border border-neutral-200/80 dark:border-neutral-800 shadow-apple-sm space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">Context Distribution</span>
              <h3 className="text-lg font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
                Where You Commit Convictions
              </h3>
            </div>
            <span className="text-xs font-mono text-neutral-400">{decisions.length} Total Records</span>
          </div>

          <div className="space-y-3">
            {Object.entries(categoryCounts).map(([cat, count]) => {
              const pct = Math.round((count / decisions.length) * 100);
              return (
                <div key={cat} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-neutral-700 dark:text-neutral-300 font-medium">{cat}</span>
                    <span className="text-neutral-400">{count} records ({pct}%)</span>
                  </div>
                  <div className="h-1.5 w-full bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-neutral-900 dark:bg-neutral-100 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="py-16 text-center rounded-3xl bg-white dark:bg-[#121214] border border-neutral-200 dark:border-neutral-800 p-8">
          <p className="text-sm text-neutral-500">Record decisions to see your context distribution.</p>
        </div>
      )}

      {/* RECURRING PATTERNS OBSERVATIONS */}
      <div className="space-y-6">
        <div>
          <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">Synthesized Patterns</span>
          <h3 className="text-xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
            Epistemic Observations
          </h3>
          <p className="text-xs text-neutral-500 mt-1">
            Data-driven patterns derived from comparing locked assumptions with actual outcome reviews.
          </p>
        </div>

        {patterns.length === 0 ? (
          <div className="py-16 text-center rounded-3xl bg-white dark:bg-[#121214] border border-dashed border-neutral-200 dark:border-neutral-800 p-8 space-y-2">
            <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
              Insufficient historical retrospective data
            </p>
            <p className="text-xs text-neutral-400 max-w-md mx-auto">
              Decision DNA requires at least 2 reviewed decisions to synthesize recurring patterns across assumptions and outcomes without making unfounded assumptions.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {patterns.map((pat) => (
              <div
                key={pat.id}
                className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-[#121214] border border-neutral-200/80 dark:border-neutral-800 shadow-apple-sm space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-neutral-500 uppercase tracking-wider font-semibold">
                      {pat.category}
                    </span>
                    <span className="text-neutral-400">{pat.frequency}</span>
                  </div>

                  <h4 className="text-base font-semibold text-neutral-900 dark:text-neutral-100 tracking-tight leading-snug">
                    {pat.observation}
                  </h4>

                  <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed pt-1">
                    {pat.implication}
                  </p>
                </div>

                <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800/80">
                  <span className="text-[10px] font-mono text-neutral-400 uppercase block mb-1.5">
                    Evidence in Journal:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {pat.evidenceDecisions.map((ref) => (
                      <Link
                        key={ref.id}
                        href={`/app/decisions/${ref.id}`}
                        className="inline-flex items-center space-x-1 text-[11px] font-mono px-2.5 py-1 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
                      >
                        <span>DECISION #{String(ref.number).padStart(3, '0')}</span>
                        <ArrowUpRight className="w-3 h-3 text-neutral-400" />
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* EPISTEMIC MATRIX */}
      <div className="pt-4 border-t border-neutral-200/60 dark:border-neutral-800/60">
        <DecisionQualityMatrix />
      </div>
    </div>
  );
}
