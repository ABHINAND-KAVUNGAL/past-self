'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Lock, Sparkles, CheckCircle2, ShieldCheck, ChevronRight } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative pt-20 sm:pt-28 pb-20 px-6 sm:px-8 max-w-6xl mx-auto text-center">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 text-xs font-mono mb-8 border border-neutral-200 dark:border-neutral-700 animate-fade-in">
          <span className="w-1.5 h-1.5 rounded-full bg-neutral-900 dark:bg-neutral-100 animate-pulse" />
          <span>PAST SELF · AI Decision Journal</span>
        </div>

        <h1 className="display-hero max-w-4xl mx-auto text-neutral-900 dark:text-neutral-100 font-semibold tracking-tightest mb-6 leading-tight">
          Know why you made the decision.
        </h1>

        <p className="display-subheadline max-w-2xl mx-auto text-neutral-500 dark:text-neutral-400 mb-10 leading-relaxed font-normal">
          Record what you believed today. Ask your past self tomorrow.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
          <Link href="/decisions/new" className="apple-button-primary w-full sm:w-auto text-base py-3.5 px-8">
            <span>Start a Decision</span>
            <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
          <Link href="/dashboard" className="apple-button-secondary w-full sm:w-auto text-base py-3.5 px-8">
            <span>See how it works</span>
          </Link>
        </div>

        {/* Hero Product Visual: Decision #047 Mockup */}
        <div className="relative mx-auto max-w-5xl rounded-3xl bg-white dark:bg-[#121214] border border-neutral-200/80 dark:border-neutral-800 p-6 sm:p-10 shadow-apple-lg text-left overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-neutral-100 dark:border-neutral-800 font-mono text-xs text-neutral-400">
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-neutral-900 dark:bg-neutral-100" />
              <span className="font-semibold text-neutral-800 dark:text-neutral-200">DECISION #047</span>
              <span>·</span>
              <span>LOCKED MARCH 12, 2024</span>
            </div>
            <div className="flex items-center space-x-2 text-emerald-600 dark:text-emerald-400 font-sans font-medium text-xs">
              <ShieldCheck className="w-4 h-4" />
              <span>Cryptographically Sealed · Immutable</span>
            </div>
          </div>

          <div className="mt-8 space-y-6">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
              Leaving Senior Role to Join Frontier AI Lab as Founding Engineer
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
              <div className="space-y-3">
                <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">Historical Reasoning Recorded</span>
                <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed font-serif italic">
                  &ldquo;The opportunity cost of remaining in large-tech infrastructure for another 2 years is high during a generational platform shift. Even if the startup fails, the experiential learning from building agentic runtimes provides enduring leverage.&rdquo;
                </p>
              </div>

              <div className="space-y-3">
                <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">Testable Quantified Forecast</span>
                <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200/60 dark:border-neutral-800">
                  <div className="flex items-center justify-between text-xs font-mono text-neutral-500 mb-1">
                    <span>Target: ARR &gt; $1.5M</span>
                    <span className="font-semibold text-neutral-900 dark:text-neutral-100">65% Confidence</span>
                  </div>
                  <div className="text-xs text-neutral-400">
                    Expected Review: March 1, 2025 · Actual: $2.1M ARR (Verified True)
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Past Self Preview */}
            <div className="mt-6 p-5 rounded-2xl bg-neutral-100/70 dark:bg-neutral-800/50 border border-neutral-200/80 dark:border-neutral-700/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full bg-neutral-900 dark:bg-white text-white dark:text-black flex items-center justify-center text-xs font-mono shrink-0">
                  PS
                </div>
                <div className="text-xs sm:text-sm">
                  <span className="font-semibold text-neutral-900 dark:text-neutral-100">Ask Your Past Self:</span>
                  <span className="text-neutral-500 dark:text-neutral-400 ml-1.5 italic">
                    &ldquo;What were we most worried about before locking this?&rdquo;
                  </span>
                </div>
              </div>
              <Link
                href="/app/decisions/demo-001"
                className="shrink-0 text-xs font-mono font-medium text-neutral-900 dark:text-white hover:underline flex items-center space-x-1"
              >
                <span>Interrogate Record</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* EDITORIAL PRODUCT SHOWCASE */}
      <section className="py-24 px-6 sm:px-8 border-t border-neutral-200/60 dark:border-neutral-800/60">
        <div className="max-w-6xl mx-auto space-y-36">

          {/* Feature 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-6">
              <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">01 · Natural Ingestion</span>
              <h2 className="display-title text-neutral-900 dark:text-neutral-100">
                Capture the reasoning.
              </h2>
              <p className="text-base sm:text-lg text-neutral-500 dark:text-neutral-400 leading-relaxed">
                Write unconstrained thoughts just like a journal. PAST SELF parses your stream of consciousness into an epistemic model: identifying assumptions, alternatives considered, pre-mortem failure modes, and testable predictions.
              </p>
              <ul className="space-y-3 pt-2 text-sm text-neutral-600 dark:text-neutral-300">
                <li className="flex items-center space-x-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-neutral-900 dark:bg-neutral-100" />
                  <span>&ldquo;What must be true for this decision to work?&rdquo;</span>
                </li>
                <li className="flex items-center space-x-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-neutral-900 dark:bg-neutral-100" />
                  <span>Concise follow-up questions targeted only where information is missing.</span>
                </li>
              </ul>
            </div>

            <div className="p-6 sm:p-8 rounded-3xl bg-neutral-100/80 dark:bg-neutral-900/60 border border-neutral-200 dark:border-neutral-800 space-y-4 shadow-apple-sm">
              <span className="text-xs font-mono text-neutral-400">INPUT STREAM</span>
              <div className="p-4 rounded-2xl bg-white dark:bg-black border border-neutral-200 dark:border-neutral-800 text-sm font-serif italic text-neutral-800 dark:text-neutral-200 leading-relaxed">
                &ldquo;I&apos;m considering leaving my corporate engineering job to join a seed-stage team building agent runtimes...&rdquo;
              </div>
              <div className="flex items-center space-x-2 text-xs font-mono text-neutral-500 pt-2">
                <Sparkles className="w-4 h-4 text-neutral-400" />
                <span>Extracted: 3 Assumptions · 2 Alternatives · 1 Pre-Mortem Risk</span>
              </div>
            </div>
          </div>

          {/* Feature 2 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="order-2 lg:order-1 p-6 sm:p-8 rounded-3xl bg-neutral-100/80 dark:bg-neutral-900/60 border border-neutral-200 dark:border-neutral-800 space-y-4 shadow-apple-sm">
              <div className="p-6 rounded-2xl bg-white dark:bg-black border border-neutral-200 dark:border-neutral-800 space-y-4">
                <div className="flex items-center justify-between text-xs font-mono text-neutral-400">
                  <span>RECORD HASH</span>
                  <span className="text-emerald-600 dark:text-emerald-400">IMMUTABLE</span>
                </div>
                <div className="font-mono text-xs text-neutral-500 truncate">
                  sha256:7f92a1c0d481b9e8432ef100a9438914b1e532a240d...
                </div>
                <div className="pt-2">
                  <div className="w-full py-2.5 rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-center font-medium text-xs tracking-tight">
                    LOCKED RECORD · MARCH 12, 2024
                  </div>
                </div>
              </div>
            </div>

            <div className="order-1 lg:order-2 space-y-6">
              <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">02 · Tamper-Proofing</span>
              <h2 className="display-title text-neutral-900 dark:text-neutral-100">
                Lock the moment.
              </h2>
              <p className="text-base sm:text-lg text-neutral-500 dark:text-neutral-400 leading-relaxed">
                Hindsight bias is the human mind&apos;s greatest distortion. Once an outcome is known, we rewrite our past memories to pretend we foresaw it all along. Locking freezes your reasoning into an immutable capsule.
              </p>
              <div className="p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs font-mono text-neutral-500">
                &ldquo;Your reasoning has been recorded. Once locked, the baseline cannot be rewritten.&rdquo;
              </div>
            </div>
          </div>

          {/* Feature 3 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-6">
              <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">03 · The Signature Interrogation</span>
              <h2 className="display-title text-neutral-900 dark:text-neutral-100">
                Meet your past self.
              </h2>
              <p className="text-base sm:text-lg text-neutral-500 dark:text-neutral-400 leading-relaxed">
                Months or years later, sit across the table from who you were. Ask: <em>&ldquo;Why did I reject that alternative?&rdquo;</em>, <em>&ldquo;What was I afraid of?&rdquo;</em> The AI reconstructs your past reasoning using exclusively what you recorded.
              </p>
              <p className="text-xs text-neutral-400 font-mono">
                Strict AI Accuracy: Never invents memories. If unrecorded, answers &ldquo;I don&apos;t have that recorded.&rdquo;
              </p>
            </div>

            <div className="p-6 sm:p-8 rounded-3xl bg-neutral-100/80 dark:bg-neutral-900/60 border border-neutral-200 dark:border-neutral-800 space-y-3 shadow-apple-sm">
              <div className="p-4 rounded-2xl bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 text-xs ml-auto max-w-[80%]">
                &ldquo;Why did we reject the counter-offer from the bank?&rdquo;
              </div>
              <div className="p-4 rounded-2xl bg-white dark:bg-black border border-neutral-200 dark:border-neutral-800 text-xs text-neutral-800 dark:text-neutral-200 max-w-[90%] space-y-2">
                <div className="font-mono text-[10px] text-neutral-400">PAST SELF (IMMUTABLE RECORD)</div>
                <p>
                  You recorded: <em>&ldquo;Counter-offer required 3 years in enterprise risk compliance. Speed of learning would be 4x slower.&rdquo;</em>
                </p>
              </div>
            </div>
          </div>

          {/* Feature 4 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="order-2 lg:order-1 p-6 sm:p-8 rounded-3xl bg-neutral-100/80 dark:bg-neutral-900/60 border border-neutral-200 dark:border-neutral-800 space-y-4 shadow-apple-sm">
              <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                <div className="p-4 rounded-2xl bg-white dark:bg-black border border-neutral-200 dark:border-neutral-800 space-y-2">
                  <span className="text-neutral-400 uppercase">EXPECTED</span>
                  <p className="text-neutral-800 dark:text-neutral-200 font-sans text-xs">
                    Interest rates drop below 5.5% within 24 months, enabling cheap mortgage refinance.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-white dark:bg-black border border-neutral-200 dark:border-neutral-800 space-y-2">
                  <span className="text-rose-500 uppercase">ACTUAL</span>
                  <p className="text-neutral-800 dark:text-neutral-200 font-sans text-xs">
                    Macro rate environment stayed elevated; refinance uneconomic.
                  </p>
                </div>
              </div>
            </div>

            <div className="order-1 lg:order-2 space-y-6">
              <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">04 · Retrospective</span>
              <h2 className="display-title text-neutral-900 dark:text-neutral-100">
                See expectation vs reality.
              </h2>
              <p className="text-base sm:text-lg text-neutral-500 dark:text-neutral-400 leading-relaxed">
                When the review date arrives, evaluate what actually happened without emotional revisionism. Separate decision process quality from outcome luck.
              </p>
            </div>
          </div>

          {/* Feature 5 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-6">
              <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">05 · Calibration</span>
              <h2 className="display-title text-neutral-900 dark:text-neutral-100">
                Learn from your predictions.
              </h2>
              <p className="text-base sm:text-lg text-neutral-500 dark:text-neutral-400 leading-relaxed">
                When you say you are 80% confident, does it happen 80% of the time? PAST SELF measures your empirical calibration curve and reveals recurring cognitive blind spots.
              </p>
            </div>

            <div className="p-6 sm:p-8 rounded-3xl bg-neutral-100/80 dark:bg-neutral-900/60 border border-neutral-200 dark:border-neutral-800 shadow-apple-sm">
              <div className="flex justify-between items-center text-xs font-mono mb-4 text-neutral-500">
                <span>STATED CONFIDENCE</span>
                <span>ACTUAL REALIZATION</span>
              </div>
              <div className="space-y-2 text-xs font-mono">
                <div className="flex justify-between p-2.5 rounded-xl bg-white dark:bg-black">
                  <span>80% Confidence</span>
                  <span className="font-semibold text-neutral-900 dark:text-neutral-100">91% Actual (Disciplined)</span>
                </div>
                <div className="flex justify-between p-2.5 rounded-xl bg-white dark:bg-black">
                  <span>60% Confidence</span>
                  <span className="font-semibold text-amber-600 dark:text-amber-400">42% Actual (Optimism Bias)</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* LARGE IMMERSIVE VISUAL STATEMENT */}
      <section className="py-32 px-6 sm:px-8 bg-neutral-950 text-white text-center">
        <div className="max-w-4xl mx-auto space-y-8">
          <span className="text-xs font-mono text-neutral-400 uppercase tracking-widest">
            A Lifetime of Convictions
          </span>
          <h2 className="display-hero font-semibold tracking-tightest">
            Your decisions have a history.
          </h2>
          <p className="text-base sm:text-lg text-neutral-400 max-w-2xl mx-auto leading-relaxed">
            Every major pivot in your life was guided by specific assumptions. Build an archive of your intellectual evolution that only compounds with time.
          </p>
          <div className="pt-4">
            <Link
              href="/app"
              className="inline-flex items-center justify-center bg-white text-neutral-900 font-medium rounded-full py-3.5 px-8 text-sm hover:bg-neutral-100 transition-all"
            >
              <span>Explore Journal Interface</span>
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-28 px-6 sm:px-8 max-w-4xl mx-auto text-center">
        <h2 className="display-title text-neutral-900 dark:text-neutral-100 mb-4">
          Your future self will have questions.
        </h2>
        <p className="display-subheadline text-neutral-500 dark:text-neutral-400 mb-8 max-w-xl mx-auto font-normal">
          Give them something accurate to look back on.
        </p>
        <Link href="/app/decisions/new" className="apple-button-primary text-base py-3.5 px-8">
          <span>Start your first decision</span>
        </Link>
      </section>

      <Footer />
    </div>
  );
}
