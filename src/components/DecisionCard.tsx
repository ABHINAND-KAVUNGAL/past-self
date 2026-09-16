import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, Lock, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import { Decision } from '@/lib/types';

interface DecisionCardProps {
  decision: Decision;
}

export default function DecisionCard({ decision }: DecisionCardProps) {
  const isReviewed = decision.status === 'reviewed';

  // Calculate days until review
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const reviewDate = new Date(decision.reviewDate);
  reviewDate.setHours(0, 0, 0, 0);
  const diffTime = reviewDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  const isOverdue = !isReviewed && diffDays < 0;
  const isDueSoon = !isReviewed && diffDays >= 0 && diffDays <= 30;

  return (
    <Link
      href={`/decisions/${decision.id}`}
      className="group block p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#121214] border border-neutral-200/70 dark:border-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-600 transition-all duration-300 shadow-apple-sm"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-neutral-400">
          <span className="font-semibold text-neutral-800 dark:text-neutral-200">
            DECISION #{String(decision.number).padStart(3, '0')}
          </span>
          <span>•</span>
          <span className="uppercase tracking-wider">{decision.category}</span>
          <span>•</span>
          <span>
            {new Date(decision.lockedAt || decision.createdAt).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            })}
          </span>

          {decision.isDemo && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200/60 dark:border-amber-800/40">
              Sample Record
            </span>
          )}
        </div>

        {/* Status Pill */}
        <div className="flex items-center space-x-2">
          {isReviewed ? (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40">
              <CheckCircle2 className="w-3 h-3 mr-1" />
              Reviewed
            </span>
          ) : isOverdue ? (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800/40">
              <AlertTriangle className="w-3 h-3 mr-1" />
              Review Overdue ({Math.abs(diffDays)}d)
            </span>
          ) : isDueSoon ? (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40">
              <Clock className="w-3 h-3 mr-1" />
              Review in {diffDays}d
            </span>
          ) : (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700">
              <Lock className="w-3 h-3 mr-1" />
              Locked &amp; Active
            </span>
          )}
        </div>
      </div>

      {/* Decision Title */}
      <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 group-hover:text-neutral-700 dark:group-hover:text-neutral-300 transition-colors mb-3 leading-snug">
        {decision.title}
      </h3>

      {/* Core Reasoning */}
      <p className="text-sm text-neutral-500 dark:text-neutral-400 line-clamp-2 leading-relaxed mb-5">
        {decision.reasoning}
      </p>

      {/* Footer Details */}
      <div className="flex flex-wrap items-center justify-between pt-4 border-t border-neutral-100 dark:border-neutral-800/80 text-xs text-neutral-400 font-mono gap-2">
        <div className="flex items-center space-x-3">
          <span>{decision.assumptions.length} assumptions</span>
          <span>•</span>
          <span>{decision.alternatives.length} rejected</span>
          <span>•</span>
          <span>{decision.predictions.length} predictions</span>
        </div>

        <div className="flex items-center space-x-1 text-neutral-700 dark:text-neutral-300 font-medium group-hover:translate-x-0.5 transition-transform">
          <span>Inspect Record</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </div>
      </div>
    </Link>
  );
}
