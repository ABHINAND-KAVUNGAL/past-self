import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="w-full border-t border-neutral-200/60 dark:border-neutral-800/60 bg-neutral-50/50 dark:bg-black py-16 px-6 sm:px-8 transition-colors">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
        <div>
          <div className="text-sm font-semibold tracking-tighter text-neutral-900 dark:text-neutral-100 mb-1">
            PAST SELF
          </div>
          <p className="text-xs text-neutral-500 max-w-sm">
            The immutable AI decision journal designed to preserve convictions, eliminate hindsight bias, and calibrate foresight.
          </p>
        </div>

        <div className="flex flex-wrap gap-8 text-xs text-neutral-500 dark:text-neutral-400">
          <Link href="/app/journal" className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors">
            Journal
          </Link>
          <Link href="/app" className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors">
            Decisions
          </Link>
          <Link href="/app/patterns" className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors">
            Insights
          </Link>
          <span className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors cursor-pointer">
            Privacy
          </span>
          <span className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors cursor-pointer">
            Terms
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-10 pt-6 border-t border-neutral-200/40 dark:border-neutral-800/40 flex flex-col sm:flex-row justify-between text-[11px] text-neutral-400">
        <p>© {new Date().getFullYear()} PAST SELF Inc. All rights reserved.</p>
        <p className="mt-2 sm:mt-0 font-mono">Designed for clarity and intellectual honesty.</p>
      </div>
    </footer>
  );
}
