'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X, ArrowRight, Calendar, Tag, ShieldCheck } from 'lucide-react';
import { useDecisions } from '@/lib/store';
import { Decision } from '@/lib/types';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const router = useRouter();
  const { decisions } = useDecisions();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Filter across all fields
  const q = query.toLowerCase().trim();
  const results = q === '' ? [] : decisions.filter((d) => {
    const titleMatch = d.title.toLowerCase().includes(q);
    const reasoningMatch = d.reasoning.toLowerCase().includes(q);
    const contextMatch = d.context.toLowerCase().includes(q);
    const tagMatch = d.tags.some(t => t.toLowerCase().includes(q));
    const assumptionMatch = d.assumptions.some(a => a.statement.toLowerCase().includes(q) || (a.evidence && a.evidence.toLowerCase().includes(q)));
    const altMatch = d.alternatives.some(alt => alt.title.toLowerCase().includes(q) || alt.rejectionReason.toLowerCase().includes(q));
    const predMatch = d.predictions.some(p => p.statement.toLowerCase().includes(q) || p.expectedOutcome.toLowerCase().includes(q));
    const outcomeMatch = d.outcome && (
      d.outcome.actualOutcome.toLowerCase().includes(q) ||
      d.outcome.lessonsLearned.toLowerCase().includes(q) ||
      d.outcome.unexpectedEvents.toLowerCase().includes(q)
    );

    return titleMatch || reasoningMatch || contextMatch || tagMatch || assumptionMatch || altMatch || predMatch || outcomeMatch;
  });

  const handleSelect = (decisionId: string) => {
    onClose();
    router.push(`/decisions/${decisionId}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/40 backdrop-blur-sm animate-fade-in">
      <div
        className="w-full max-w-2xl bg-white dark:bg-neutral-900 rounded-2xl shadow-apple-lg border border-neutral-200 dark:border-neutral-800 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-5 py-4 border-b border-neutral-200/80 dark:border-neutral-800">
          <Search className="w-5 h-5 text-neutral-400 mr-3 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search decisions, assumptions, predictions, outcomes, lessons..."
            className="w-full bg-transparent text-base sm:text-lg text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none tracking-tight"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 mr-2"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="text-xs font-mono px-2 py-1 bg-neutral-100 dark:bg-neutral-800 text-neutral-500 rounded"
          >
            ESC
          </button>
        </div>

        {/* Results Body */}
        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-2">
          {query.trim() === '' ? (
            <div className="py-12 text-center text-neutral-400 text-sm">
              Type keywords to search through historical beliefs, pre-mortems, and outcomes.
            </div>
          ) : results.length === 0 ? (
            <div className="py-12 text-center text-neutral-400 text-sm">
              No matching records found in your journal for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((d) => (
              <div
                key={d.id}
                onClick={() => handleSelect(d.id)}
                className="group p-4 rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-800/50 cursor-pointer border border-transparent hover:border-neutral-200 dark:hover:border-neutral-700 transition-all flex items-start justify-between"
              >
                <div className="space-y-1.5 max-w-[85%]">
                  <div className="flex items-center space-x-2.5 text-xs text-neutral-400 font-mono">
                    <span>DECISION #{String(d.number).padStart(3, '0')}</span>
                    <span>•</span>
                    <span className="uppercase tracking-wider">{d.category}</span>
                    <span>•</span>
                    <span className="capitalize">{d.status}</span>
                  </div>

                  <h4 className="text-base font-medium text-neutral-900 dark:text-neutral-100 group-hover:text-neutral-700 dark:group-hover:text-neutral-300">
                    {d.title}
                  </h4>

                  <p className="text-xs text-neutral-500 line-clamp-2 leading-relaxed">
                    {d.reasoning}
                  </p>

                  <div className="flex flex-wrap gap-2 pt-1 text-[11px] text-neutral-400">
                    <span className="inline-flex items-center">
                      <ShieldCheck className="w-3 h-3 mr-1 text-neutral-400" />
                      {d.assumptions.length} assumptions
                    </span>
                    <span>•</span>
                    <span>{d.predictions.length} predictions</span>
                    {d.outcome && (
                      <>
                        <span>•</span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-medium">Outcome Reviewed</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="pt-2 text-neutral-300 group-hover:text-neutral-700 dark:group-hover:text-neutral-300 transition-colors">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
