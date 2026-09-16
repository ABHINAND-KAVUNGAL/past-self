'use client';

import React, { useState, useRef, useEffect } from 'react';
import { X, CornerDownLeft, Lock, ShieldCheck, AlertCircle, Quote } from 'lucide-react';
import { Decision, PastSelfMessage } from '@/lib/types';
import { askPastSelf } from '@/lib/ai-engine';

interface AskPastSelfModalProps {
  decision: Decision;
  isOpen: boolean;
  onClose: () => void;
}

export default function AskPastSelfModal({ decision, isOpen, onClose }: AskPastSelfModalProps) {
  const [messages, setMessages] = useState<PastSelfMessage[]>([]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const lockDateStr = new Date(decision.lockedAt || decision.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  useEffect(() => {
    if (isOpen) {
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

      // Attempt to load past interrogations from database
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

      setTimeout(() => inputRef.current?.focus(), 80);
    } else {
      setMessages([]);
      setInput('');
    }
  }, [isOpen, decision, lockDateStr]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  if (!isOpen) return null;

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
        // Fallback to local heuristic engine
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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl h-[88vh] max-h-[760px] bg-[#FBFBFD] dark:bg-[#121214] rounded-3xl border border-neutral-200/80 dark:border-neutral-800 flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Understated Header */}
        <div className="px-6 py-4 border-b border-neutral-200/60 dark:border-neutral-800/80 flex items-center justify-between bg-white dark:bg-black/40">
          <div className="space-y-0.5">
            <div className="flex items-center space-x-2 text-xs font-mono text-neutral-400">
              <span className="flex items-center text-neutral-800 dark:text-neutral-200 font-medium">
                <Lock className="w-3 h-3 mr-1 text-neutral-500" />
                IMMUTABLE SNAPSHOT
              </span>
              <span>•</span>
              <span>LOCKED {lockDateStr.toUpperCase()}</span>
            </div>
            <h2 className="text-sm sm:text-base font-semibold text-neutral-900 dark:text-neutral-100 truncate max-w-lg">
              Past Self: {decision.title}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors"
            aria-label="Close dialogue"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Conversation Stream */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            const isUnknown = msg.epistemicType === 'UNKNOWN';

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-2`}
              >
                {/* Speaker Label */}
                <div className="flex items-center space-x-2 text-[11px] font-mono text-neutral-400 px-1">
                  <span>{isUser ? 'YOU (TODAY)' : `PAST SELF (${lockDateStr})`}</span>
                  {!isUser && (
                    <span
                      className={`px-1.5 py-0.2 rounded text-[10px] font-mono ${
                        isUnknown
                          ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-500'
                          : 'bg-neutral-200/70 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200'
                      }`}
                    >
                      {msg.epistemicType}
                    </span>
                  )}
                </div>

                {/* Message Body */}
                <div
                  className={`max-w-[85%] sm:max-w-[78%] rounded-2xl p-4 sm:p-5 text-sm leading-relaxed ${
                    isUser
                      ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                      : isUnknown
                      ? 'bg-white dark:bg-[#1a1a1c] border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
                      : 'bg-white dark:bg-[#1a1a1c] border border-neutral-200/80 dark:border-neutral-800 text-neutral-800 dark:text-neutral-200 shadow-apple-sm'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>

                  {/* Primary Source Citations */}
                  {msg.recordedQuotes && msg.recordedQuotes.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800 space-y-2">
                      <span className="text-[10px] font-mono text-neutral-400 block uppercase tracking-wider">
                        Verbatim Snapshot Evidence
                      </span>
                      {msg.recordedQuotes.map((quote, qIdx) => (
                        <div
                          key={qIdx}
                          className="p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200/60 dark:border-neutral-800 text-xs font-serif italic text-neutral-700 dark:text-neutral-300 space-y-1"
                        >
                          <div className="text-[10px] font-mono not-italic text-neutral-400 uppercase font-sans">
                            {quote.label}
                          </div>
                          <div>&ldquo;{quote.quote}&rdquo;</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Epistemic boundary badge */}
                  {isUnknown && (
                    <div className="mt-3 pt-2.5 border-t border-neutral-200 dark:border-neutral-800 text-[11px] font-mono text-neutral-500 flex items-center space-x-1.5">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 text-amber-500" />
                      <span>Zero hallucination guarantee: detail absent from frozen record.</span>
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
              <div className="p-4 rounded-2xl bg-white dark:bg-[#1a1a1c] border border-neutral-200/80 dark:border-neutral-800 text-xs font-mono text-neutral-400 flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-neutral-400 animate-pulse" />
                <span>Interrogating immutable snapshot...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Sample questions chips */}
        <div className="px-6 py-2 border-t border-neutral-100 dark:border-neutral-800/60 bg-white/60 dark:bg-black/20 overflow-x-auto whitespace-nowrap scrollbar-none flex items-center space-x-2">
          <span className="text-[10px] font-mono text-neutral-400 shrink-0 uppercase">Interrogate:</span>
          {samplePrompts.map((prompt) => (
            <button
              key={prompt}
              onClick={() => handleSend(prompt)}
              className="text-xs px-2.5 py-1 rounded-full bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200/80 dark:hover:bg-neutral-700 text-neutral-600 dark:text-neutral-300 transition-colors shrink-0"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-4 sm:p-6 border-t border-neutral-200/60 dark:border-neutral-800 bg-white dark:bg-black/60">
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
              className="flex-1 px-4 py-3 text-sm rounded-full bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-400 dark:focus:ring-neutral-600 transition-all placeholder:text-neutral-400"
            />
            <button
              type="submit"
              disabled={!input.trim() || isThinking}
              className="apple-button-primary !py-3 !px-4 !rounded-full shrink-0 disabled:opacity-40"
              aria-label="Send query"
            >
              <CornerDownLeft className="w-4 h-4" />
            </button>
          </form>
          <div className="mt-2 text-center text-[10px] font-mono text-neutral-400 flex items-center justify-center space-x-1.5">
            <ShieldCheck className="w-3 h-3 text-emerald-600" />
            <span>Strict Epistemic Isolation • Reconstructs only what was recorded</span>
          </div>
        </div>
      </div>
    </div>
  );
}
