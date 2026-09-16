import React from 'react';

export default function DecisionQualityMatrix() {
  return (
    <div className="w-full bg-white dark:bg-[#121214] rounded-3xl p-6 sm:p-8 border border-neutral-200/80 dark:border-neutral-800 shadow-apple-sm">
      <div className="mb-6">
        <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">Epistemic Foundation</span>
        <h3 className="text-xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
          Decision Reasoning vs. Outcome Quality
        </h3>
        <p className="text-xs text-neutral-500 mt-1 max-w-2xl leading-relaxed">
          The fundamental premise of PAST SELF: A bad outcome does not imply flawed reasoning, and a good outcome does not validate foolish assumptions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Quadrant 1: Deserved Win */}
        <div className="p-5 rounded-2xl bg-neutral-50/80 dark:bg-neutral-800/40 border border-neutral-200/60 dark:border-neutral-700/60 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-semibold uppercase">
              Deserved Win
            </span>
            <span className="text-[11px] font-mono text-neutral-400">Good Process · Good Outcome</span>
          </div>
          <h4 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
            Validated Competence
          </h4>
          <p className="text-xs text-neutral-500 leading-relaxed">
            Rigorous pre-mortems, accurate confidence calibration, and disciplined execution yield expected upside. (e.g. Decision #001 & #004)
          </p>
        </div>

        {/* Quadrant 2: Bad Break */}
        <div className="p-5 rounded-2xl bg-neutral-50/80 dark:bg-neutral-800/40 border border-neutral-200/60 dark:border-neutral-700/60 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-blue-600 dark:text-blue-400 font-semibold uppercase">
              Bad Break
            </span>
            <span className="text-[11px] font-mono text-neutral-400">Good Process · Bad Outcome</span>
          </div>
          <h4 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
            Unlucky Variance
          </h4>
          <p className="text-xs text-neutral-500 leading-relaxed">
            The decision had positive expected value with properly bounded downside, but uncontrollable macro variables or low-probability tail risks materialized. (e.g. Decision #002)
          </p>
        </div>

        {/* Quadrant 3: Dumb Luck */}
        <div className="p-5 rounded-2xl bg-neutral-50/80 dark:bg-neutral-800/40 border border-neutral-200/60 dark:border-neutral-700/60 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-amber-600 dark:text-amber-400 font-semibold uppercase">
              Dumb Luck
            </span>
            <span className="text-[11px] font-mono text-neutral-400">Bad Process · Good Outcome</span>
          </div>
          <h4 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
            Hazardous Success
          </h4>
          <p className="text-xs text-neutral-500 leading-relaxed">
            Unexamined assumptions and careless risk estimation got saved by favorable random variance. The most dangerous state because it reinforces poor habits.
          </p>
        </div>

        {/* Quadrant 4: Poetic Justice */}
        <div className="p-5 rounded-2xl bg-neutral-50/80 dark:bg-neutral-800/40 border border-neutral-200/60 dark:border-neutral-700/60 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-rose-600 dark:text-rose-400 font-semibold uppercase">
              Poetic Justice
            </span>
            <span className="text-[11px] font-mono text-neutral-400">Bad Process · Bad Outcome</span>
          </div>
          <h4 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
            Predictable Penalty
          </h4>
          <p className="text-xs text-neutral-500 leading-relaxed">
            Ignoring obvious risks, failing to conduct pre-mortems, or succumbing to wishful thinking predictably produces negative consequences.
          </p>
        </div>
      </div>
    </div>
  );
}
