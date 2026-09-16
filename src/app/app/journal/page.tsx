'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Sparkles, CornerDownLeft, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { useDecisions } from '@/lib/store';
import { askJournalGlobal } from '@/lib/ai-engine';

interface JournalChatEntry {
  id: string;
  query: string;
  answer: string;
  citedDecisions: Array<{ id: string; number: number; title: string }>;
  timestamp: string;
}

export default function GlobalJournalPage() {
  const { decisions, isHydrated } = useDecisions();
  const [query, setQuery] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [history, setHistory] = useState<JournalChatEntry[]>([]);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isHydrated && decisions.length > 0 && history.length === 0) {
      // Initialize with an honest summary of actual records
      const firstDecision = decisions[0];
      setHistory([
        {
          id: 'init-1',
          query: `What decisions have I recorded so far?`,
          answer: `You currently have **${decisions.length} decision(s)** recorded in your journal across categories: **${Array.from(new Set(decisions.map(d => d.category))).join(', ')}**.\n\n` +
            `Your most recent record is **Decision #${String(firstDecision.number).padStart(3, '0')}** (*${firstDecision.title}*).\n\n` +
            `You can query specific themes, ask which assumptions were invalidated, or search across your predictions and pre-mortems.`,
          citedDecisions: [
            { id: firstDecision.id, number: firstDecision.number, title: firstDecision.title }
          ],
          timestamp: new Date().toISOString()
        }
      ]);
    }
  }, [isHydrated, decisions, history.length]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history, isThinking]);

  if (!isHydrated) {
    return (
      <div className="py-24 text-center text-sm font-mono text-neutral-400">
        Indexing journal records...
      </div>
    );
  }

  const handleAsk = (textToSend?: string) => {
    const text = textToSend || query;
    if (!text.trim()) return;

    setIsThinking(true);
    if (!textToSend) setQuery('');

    setTimeout(() => {
      const result = askJournalGlobal(text.trim(), decisions);
      const newEntry: JournalChatEntry = {
        id: `entry-${Date.now()}`,
        query: text.trim(),
        answer: result.answer,
        citedDecisions: result.citedDecisions,
        timestamp: new Date().toISOString()
      };
      setHistory(prev => [...prev, newEntry]);
      setIsThinking(false);
    }, 400);
  };

  const samplePrompts = [
    'What assumptions were invalidated in reviews?',
    'What failure modes did I anticipate in pre-mortems?',
    'Show me all decisions involving career or strategy',
    'What predictions have I made so far?'
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-24">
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
          <span>GLOBAL RETROSPECTIVE DIALOGUE</span>
        </div>

        <h1 className="display-title font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
          Ask Your Journal
        </h1>
        <p className="text-sm sm:text-base text-neutral-500 max-w-2xl leading-relaxed">
          Cross-examine every decision in your archive. Query recurring assumptions, pre-mortem failure modes, and testable predictions with verifiable citations linking to original records.
        </p>
      </div>

      {/* Suggested Inquiries */}
      <div className="space-y-2">
        <span className="text-[11px] font-mono text-neutral-400 uppercase">Suggested Inquiries:</span>
        <div className="flex flex-wrap gap-2">
          {samplePrompts.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleAsk(p)}
              className="text-xs px-3.5 py-1.5 rounded-full bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:border-neutral-400 dark:hover:border-neutral-600 transition-all shadow-apple-sm"
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Conversation Thread */}
      <div className="space-y-8 pt-4">
        {history.map((item) => (
          <div key={item.id} className="space-y-4">
            <div className="flex items-center space-x-2 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              <span className="text-neutral-400 font-mono text-xs">QUERY:</span>
              <span>{item.query}</span>
            </div>

            <div className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-[#121214] border border-neutral-200/80 dark:border-neutral-800 shadow-apple-sm space-y-4">
              <div className="text-sm leading-relaxed text-neutral-800 dark:text-neutral-200 whitespace-pre-wrap font-sans">
                {item.answer}
              </div>

              {item.citedDecisions.length > 0 && (
                <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800/80 space-y-2">
                  <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider block">
                    Cited Decision Records:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {item.citedDecisions.map((cite) => (
                      <Link
                        key={cite.id}
                        href={`/app/decisions/${cite.id}`}
                        className="inline-flex items-center space-x-1.5 text-xs font-mono px-3 py-1.5 rounded-xl bg-neutral-50 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 border border-neutral-200/80 dark:border-neutral-700/80 transition-colors"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-neutral-400" />
                        <span className="font-semibold">DECISION #{String(cite.number).padStart(3, '0')}:</span>
                        <span className="truncate max-w-[220px]">{cite.title}</span>
                        <ArrowUpRight className="w-3 h-3 text-neutral-400" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}

        {isThinking && (
          <div className="p-6 rounded-3xl bg-white dark:bg-[#121214] border border-neutral-200/80 dark:border-neutral-800 shadow-apple-sm space-y-2">
            <div className="flex items-center space-x-2 text-xs font-mono text-neutral-400">
              <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 animate-pulse" />
              <span>Cross-referencing decision archive...</span>
            </div>
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* Floating Query Input */}
      <div className="sticky bottom-6 z-30">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAsk();
          }}
          className="flex items-center space-x-2 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md rounded-full p-2 pl-5 border border-neutral-200 dark:border-neutral-800 shadow-apple-lg focus-within:border-neutral-400"
        >
          <Sparkles className="w-4 h-4 text-neutral-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask anything across all past decisions..."
            className="flex-1 bg-transparent text-sm text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!query.trim() || isThinking}
            className="apple-button-primary !p-2.5 !rounded-full shrink-0 disabled:opacity-30"
          >
            <CornerDownLeft className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
