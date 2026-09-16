'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useDecisions } from '@/lib/store';
import { PastSelfMessage } from '@/lib/types';
import { askPastSelf } from '@/lib/ai-engine';
import { ArrowLeft, CornerDownLeft, Lock, ShieldCheck, AlertCircle } from 'lucide-react';

export default function PastSelfPage() {
  const params = useParams();
  const { getDecisionById, isHydrated } = useDecisions();
  const decision = getDecisionById(params.id as string);

  const [messages, setMessages] = useState<PastSelfMessage[]>([]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const lockDateStr = decision
    ? new Date(decision.lockedAt || decision.createdAt).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : '';

  useEffect(() => {
    if (decision) {
      const initialGreeting: PastSelfMessage = {
        id: `init-${decision.id}`,
        role: 'past-self',
        content:
          `I am your Past Self from ${lockDateStr}.\n\n` +
          `I reconstruct your exact convictions at the moment Decision #${String(decision.number).padStart(3, '0')} was locked. ` +
          `I speak exclusively from the recorded snapshot and never invent unrecorded details.`,
        timestamp: new Date().toISOString(),
        epistemicType: 'RECORDED',
      };

      fetch(`/api/decisions/${decision.id}/past-self`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && Array.isArray(data.messages) && data.messages.length > 0) {
            setMessages([initialGreeting, ...data.messages]);
          } else {
            setMessages([initialGreeting]);
          }
        })
        .catch(() => {
          setMessages([initialGreeting]);
        });
    }
  }, [decision, lockDateStr]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  if (!isHydrated) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FBFBFD] dark:bg-black">
        <Navbar />
        <main className="flex-1 max-w-4xl mx-auto px-6 py-24 text-center font-mono text-xs text-neutral-400">
          Accessing immutable snapshot...
        </main>
        <Footer />
      </div>
    );
  }

  if (!decision) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FBFBFD] dark:bg-black">
        <Navbar />
        <main className="flex-1 max-w-md mx-auto px-6 py-24 text-center space-y-4">
          <h2 className="text-xl font-semibold">Decision Not Found</h2>
          <Link href="/dashboard" className="apple-button-primary">
            Return to Dashboard
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim()) return;

    const userMsg: PastSelfMessage = {
      id: `usr-${Date.now()}`,
      role: 'user',
      content: text.trim(),
      timestamp: new Date().toISOString(),
      epistemicType: 'RECORDED',
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsThinking(true);

    try {
      const res = await fetch(`/api/decisions/${decision.id}/past-self`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: text.trim() }),
      });

      if (res.ok) {
        const data = await res.json();
        const assistantMsg: PastSelfMessage = {
          id: data.id || `ps-${Date.now()}`,
          role: 'past-self',
          content: data.answer,
          timestamp: data.timestamp || new Date().toISOString(),
          epistemicType: data.epistemicType,
          recordedQuotes: data.recordedQuotes || [],
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } else {
        const fallback = askPastSelf(decision, text.trim(), messages);
        setMessages((prev) => [...prev, fallback]);
      }
    } catch {
      const fallback = askPastSelf(decision, text.trim(), messages);
      setMessages((prev) => [...prev, fallback]);
    } finally {
      setIsThinking(false);
    }
  };

  const samplePrompts = [
    'Why did I make this choice?',
    'What was I worried about?',
    'What assumptions did I make?',
    'What alternatives did I reject?',
    'What did I expect to happen?',
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFBFD] dark:bg-black text-[#1D1D1F] dark:text-[#F5F5F7]">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-6 sm:px-8 py-8 sm:py-12 space-y-6">
        <div className="space-y-3 pb-6 border-b border-neutral-200/60 dark:border-neutral-800/60">
          <div className="flex items-center space-x-2 text-xs font-mono text-neutral-400">
            <Link
              href={`/decisions/${decision.id}`}
              className="flex items-center space-x-1.5 hover:text-neutral-900 dark:hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Decision #{String(decision.number).padStart(3, '0')}</span>
            </Link>
            <span>•</span>
            <span>PAST SELF INTERVIEW</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            Past Self: {decision.title}
          </h1>
          <p className="text-xs font-mono text-neutral-500">
            Convictions frozen on {lockDateStr}. Verified primary source interrogation.
          </p>
        </div>

        {/* Conversation Stream */}
        <div className="bg-white dark:bg-[#121214] border border-neutral-200/80 dark:border-neutral-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm min-h-[400px]">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            const isUnknown = msg.epistemicType === 'UNKNOWN';

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-2`}
              >
                <div className="flex items-center space-x-2 text-[11px] font-mono text-neutral-400 px-1">
                  <span>{isUser ? 'YOU (TODAY)' : `PAST SELF (${lockDateStr})`}</span>
                  {!isUser && (
                    <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                      {msg.epistemicType}
                    </span>
                  )}
                </div>

                <div
                  className={`max-w-[85%] rounded-2xl p-4 sm:p-5 text-sm leading-relaxed ${
                    isUser
                      ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                      : isUnknown
                      ? 'bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300'
                      : 'bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-200/80 dark:border-neutral-800 text-neutral-800 dark:text-neutral-200'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>

                  {msg.recordedQuotes && msg.recordedQuotes.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-neutral-200 dark:border-neutral-800 space-y-2">
                      <span className="text-[10px] font-mono text-neutral-400 block uppercase tracking-wider">
                        Verbatim Snapshot Citations
                      </span>
                      {msg.recordedQuotes.map((quote, qIdx) => (
                        <div
                          key={qIdx}
                          className="p-2.5 rounded-xl bg-white dark:bg-neutral-950 border border-neutral-200/60 dark:border-neutral-800 text-xs font-serif italic text-neutral-700 dark:text-neutral-300 space-y-1"
                        >
                          <div className="text-[10px] font-mono not-italic text-neutral-400 uppercase font-sans">
                            {quote.label}
                          </div>
                          <div>&ldquo;{quote.quote}&rdquo;</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {isUnknown && (
                    <div className="mt-3 pt-2 border-t border-neutral-200 dark:border-neutral-800 text-[11px] font-mono text-neutral-500 flex items-center space-x-1.5">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 text-amber-500" />
                      <span>Zero hallucination guarantee: detail absent from historical record.</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {isThinking && (
            <div className="flex flex-col items-start space-y-2">
              <span className="text-[11px] font-mono text-neutral-400 px-1">
                PAST SELF ({lockDateStr})
              </span>
              <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 text-xs font-mono text-neutral-400 flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-neutral-400 animate-pulse" />
                <span>Interrogating immutable snapshot...</span>
              </div>
            </div>
          )}

          <div ref={endRef} />
        </div>

        {/* Sample questions chips */}
        <div className="flex items-center space-x-2 overflow-x-auto whitespace-nowrap scrollbar-none py-1 text-xs">
          <span className="text-[10px] font-mono text-neutral-400 uppercase shrink-0">Interrogate:</span>
          {samplePrompts.map((prompt) => (
            <button
              key={prompt}
              onClick={() => handleSend(prompt)}
              className="px-3 py-1.5 rounded-full bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-600 dark:text-neutral-300 transition-colors shrink-0"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center space-x-2"
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask your past self from ${lockDateStr}...`}
            className="flex-1 px-5 py-3.5 text-sm rounded-full bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-400 dark:focus:ring-neutral-600 transition-all placeholder:text-neutral-400"
          />
          <button
            type="submit"
            disabled={!input.trim() || isThinking}
            className="apple-button-primary !py-3.5 !px-5 !rounded-full shrink-0 disabled:opacity-40"
          >
            <CornerDownLeft className="w-4 h-4" />
          </button>
        </form>
      </main>

      <Footer />
    </div>
  );
}
