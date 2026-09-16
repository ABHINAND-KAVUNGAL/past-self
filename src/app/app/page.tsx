'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Plus, Clock, CheckCircle2, Lock, AlertTriangle, ArrowRight, Sparkles, FolderPlus, Trash2 } from 'lucide-react';
import { useDecisions } from '@/lib/store';
import { calculateCalibration } from '@/lib/ai-engine';
import DecisionCard from '@/components/DecisionCard';

export default function DashboardPage() {
  const { decisions, isHydrated, hasDemoData, clearSampleData, loadSampleData } = useDecisions();
  const [filter, setFilter] = useState<'all' | 'active' | 'awaiting' | 'reviewed'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  if (!isHydrated) {
    return (
      <div className="py-24 text-center text-sm font-mono text-neutral-400">
        Loading journal...
      </div>
    );
  }

  // Calibration calculation from real stored data
  const { hasSufficientData, brierScore, overallAccuracyPct, totalResolvedPredictions } = calculateCalibration(decisions);

  // Review urgency classification
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const awaitingReviews = decisions.filter(d => {
    if (d.status === 'reviewed') return false;
    const revDate = new Date(d.reviewDate);
    revDate.setHours(0, 0, 0, 0);
    const diffDays = Math.ceil((revDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays <= 30;
  });

  const overdueCount = awaitingReviews.filter(d => {
    const revDate = new Date(d.reviewDate);
    revDate.setHours(0, 0, 0, 0);
    return revDate.getTime() < today.getTime();
  }).length;

  const totalDecisions = decisions.length;
  const activeDecisions = decisions.filter(d => d.status === 'locked').length;
  const resolvedDecisions = decisions.filter(d => d.status === 'reviewed').length;

  // Filtered list
  const filteredDecisions = decisions.filter(d => {
    const matchesCategory = selectedCategory === 'all' || d.category === selectedCategory;
    if (!matchesCategory) return false;

    if (filter === 'active') return d.status === 'locked';
    if (filter === 'reviewed') return d.status === 'reviewed';
    if (filter === 'awaiting') {
      const revDate = new Date(d.reviewDate);
      revDate.setHours(0, 0, 0, 0);
      return d.status !== 'reviewed' && revDate.getTime() <= today.getTime() + 30 * 24 * 60 * 60 * 1000;
    }
    return true;
  });

  const categories = ['all', 'Career', 'Investment', 'Engineering', 'Strategy', 'Product', 'Life'];

  return (
    <div className="space-y-12 sm:space-y-16 animate-fade-in pb-16">
      {/* Sample Records Notice if present */}
      {hasDemoData && (
        <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-800/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="space-y-0.5">
            <span className="font-semibold text-amber-900 dark:text-amber-300 font-mono">SAMPLE MODE ACTIVE</span>
            <p className="text-amber-800 dark:text-amber-400">
              Sample records are loaded so you can inspect the full experience. They are isolated from your real convictions.
            </p>
          </div>
          <button
            onClick={() => {
              if (confirm('Clear all sample records? Any decisions you created yourself will remain intact.')) {
                clearSampleData();
              }
            }}
            className="shrink-0 px-3 py-1.5 rounded-full bg-amber-900 dark:bg-amber-100 text-white dark:text-neutral-900 font-medium hover:opacity-90 transition-opacity"
          >
            Clear Sample Records
          </button>
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-neutral-200/60 dark:border-neutral-800/60">
        <div>
          <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">
            Decision Archive
          </span>
          <h1 className="display-title font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 mt-1">
            Past Self
          </h1>
          <p className="text-sm sm:text-base text-neutral-500 mt-1.5 max-w-xl">
            Immutable convictions, frozen in the moment of choice.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Link
            href="/app/journal"
            className="apple-button-secondary !py-2.5 !px-4 !text-xs sm:!text-sm flex items-center space-x-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Ask Your Journal</span>
          </Link>

          <Link
            href="/decisions/new"
            className="apple-button-primary !py-2.5 !px-5 !text-xs sm:!text-sm flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>New Decision</span>
          </Link>
        </div>
      </div>

      {/* EMPTY STATE IF 0 DECISIONS */}
      {totalDecisions === 0 ? (
        <div className="py-20 text-center space-y-6 max-w-xl mx-auto rounded-3xl bg-white dark:bg-[#121214] border border-neutral-200/80 dark:border-neutral-800 p-8 sm:p-12 shadow-apple-sm">
          <div className="w-12 h-12 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center mx-auto text-neutral-400">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
              Your journal is waiting.
            </h2>
            <p className="text-sm text-neutral-500 leading-relaxed">
              Every major turning point in your life was guided by specific assumptions. Record what you believe today so you can revisit and interrogate your past reasoning months from now.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link href="/decisions/new" className="apple-button-primary w-full sm:w-auto">
              <span>Start Your First Decision</span>
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </Link>
            <button
              onClick={loadSampleData}
              className="apple-button-secondary w-full sm:w-auto text-xs"
            >
              Explore Sample Decisions
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* METRICS ROW: Large Confident Numbers & Whitespace */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
            <div className="space-y-1">
              <span className="text-xs font-mono text-neutral-400 uppercase">Total Decisions</span>
              <div className="text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
                {totalDecisions}
              </div>
              <span className="text-xs text-neutral-400">Archived reasoning</span>
            </div>

            <div className="space-y-1">
              <span className="text-xs font-mono text-neutral-400 uppercase">Active &amp; Locked</span>
              <div className="text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
                {activeDecisions}
              </div>
              <span className="text-xs text-neutral-400">Awaiting maturity</span>
            </div>

            <div className="space-y-1">
              <span className="text-xs font-mono text-neutral-400 uppercase">Resolved &amp; Reviewed</span>
              <div className="text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
                {resolvedDecisions}
              </div>
              <span className="text-xs text-neutral-400">Retrospectives filed</span>
            </div>

            <div className="space-y-1">
              <span className="text-xs font-mono text-neutral-400 uppercase">Awaiting Review</span>
              <div className={`text-3xl sm:text-4xl font-semibold tracking-tight ${overdueCount > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-neutral-900 dark:text-neutral-100'}`}>
                {awaitingReviews.length}
              </div>
              <span className="text-xs text-neutral-400">
                {overdueCount > 0 ? `${overdueCount} overdue` : 'Upcoming milestones'}
              </span>
            </div>
          </div>

          {/* PREDICTION CALIBRATION EDITORIAL STRIP */}
          <div className="p-6 sm:p-7 rounded-3xl bg-neutral-100/60 dark:bg-neutral-900/50 border border-neutral-200/70 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-1 max-w-xl">
              <div className="flex items-center space-x-2 text-xs font-mono text-neutral-400">
                <span>FORECAST CALIBRATION</span>
                {hasSufficientData && (
                  <>
                    <span>•</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-medium">Brier Score: {brierScore}</span>
                  </>
                )}
              </div>
              <h3 className="text-lg font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
                {hasSufficientData
                  ? `Historical Prediction Realization: ${overallAccuracyPct}% (${totalResolvedPredictions} tested)`
                  : 'Empirical Calibration Tracking'}
              </h3>
              <p className="text-xs text-neutral-500 leading-relaxed">
                {hasSufficientData
                  ? 'Your stated confidence levels are tracked against empirical outcomes to detect optimism bias and improve judgment.'
                  : 'Quantify predictions with probability percentages. When review dates arrive, PAST SELF measures your calibration curve.'}
              </p>
            </div>

            <Link
              href="/app/calibration"
              className="shrink-0 apple-button-secondary !py-2 !px-4 !text-xs font-mono flex items-center space-x-1.5"
            >
              <span>View Calibration Curve</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {/* AWAITING / OVERDUE REVIEWS CALLOUT */}
          {awaitingReviews.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-xs font-mono text-neutral-400 uppercase tracking-wider flex items-center">
                <Clock className="w-3.5 h-3.5 mr-1.5 text-neutral-500" />
                Decisions Awaiting Review ({awaitingReviews.length})
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {awaitingReviews.map((d) => {
                  const revDate = new Date(d.reviewDate);
                  revDate.setHours(0, 0, 0, 0);
                  const isOverdue = revDate.getTime() < today.getTime();

                  return (
                    <div
                      key={d.id}
                      className="p-6 rounded-3xl bg-white dark:bg-[#121214] border border-neutral-200/80 dark:border-neutral-800 flex flex-col justify-between space-y-4 shadow-apple-sm"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2 text-xs font-mono">
                          <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                            DECISION #{String(d.number).padStart(3, '0')}
                          </span>
                          <span>•</span>
                          <span className="uppercase text-neutral-400">{d.category}</span>
                          <span>•</span>
                          <span className={isOverdue ? 'text-rose-600 dark:text-rose-400 font-medium' : 'text-amber-600 dark:text-amber-400'}>
                            {isOverdue ? 'Overdue for review' : `Review date: ${d.reviewDate}`}
                          </span>
                        </div>
                        <h4 className="text-base font-semibold text-neutral-900 dark:text-neutral-100 line-clamp-1">
                          {d.title}
                        </h4>
                        <p className="text-xs text-neutral-500 line-clamp-2 leading-relaxed">
                          {d.reasoning}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-neutral-100 dark:border-neutral-800/80">
                        <span className="text-[11px] font-mono text-neutral-400">
                          {d.predictions.length} predictions to verify
                        </span>
                        <Link
                          href={`/decisions/${d.id}/review`}
                          className="text-xs font-medium text-neutral-900 dark:text-neutral-100 hover:underline flex items-center space-x-1"
                        >
                          <span>Record Outcome</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* MAIN DECISIONS ARCHIVE */}
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
              {/* Status Filter Tabs */}
              <div className="flex items-center space-x-1 p-1 bg-neutral-100 dark:bg-neutral-900 rounded-full border border-neutral-200/60 dark:border-neutral-800 self-start">
                {[
                  { key: 'all', label: 'All' },
                  { key: 'active', label: 'Active' },
                  { key: 'awaiting', label: 'Due for Review' },
                  { key: 'reviewed', label: 'Reviewed' },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setFilter(tab.key as any)}
                    className={`text-xs px-3 py-1 rounded-full font-medium transition-all ${
                      filter === tab.key
                        ? 'bg-white dark:bg-black text-neutral-900 dark:text-neutral-100 shadow-sm'
                        : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Category Pills */}
              <div className="flex items-center space-x-1.5 overflow-x-auto scrollbar-none">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`text-[11px] font-mono uppercase px-2.5 py-1 rounded-full border transition-all ${
                      selectedCategory === cat
                        ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 border-neutral-900 dark:border-white font-medium'
                        : 'bg-transparent text-neutral-400 border-neutral-200 dark:border-neutral-800 hover:border-neutral-400'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {filteredDecisions.length === 0 ? (
              <div className="py-16 text-center rounded-3xl bg-neutral-50 dark:bg-neutral-900/30 border border-dashed border-neutral-200 dark:border-neutral-800">
                <p className="text-xs text-neutral-400 font-mono">No decisions match the current filter.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredDecisions.map((d) => (
                  <DecisionCard key={d.id} decision={d} />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
