'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Search as SearchIcon, ArrowRight, Lock, Loader2 } from 'lucide-react';
import { Decision } from '@/lib/types';

function SearchContent() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQ);
  const [results, setResults] = useState<Decision[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const performSearch = async (term: string) => {
    setLoading(true);
    setHasSearched(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(term.trim())}`);
      if (res.ok) {
        const data = await res.json();
        setResults(data.results || []);
      }
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQ) {
      performSearch(initialQ);
    }
  }, [initialQ]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(query);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFBFD] dark:bg-black text-[#1D1D1F] dark:text-[#F5F5F7]">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-6 sm:px-8 py-10 sm:py-16 space-y-8 animate-fade-in">
        <div className="space-y-3 pb-6 border-b border-neutral-200/80 dark:border-neutral-800">
          <span className="text-xs font-mono uppercase tracking-widest text-neutral-400">
            Archive Search
          </span>
          <h1 className="text-3xl font-semibold tracking-tight">Search Decisions</h1>
          <p className="text-sm text-neutral-500">
            Query across historical titles, reasoning, assumptions, alternatives, and recorded outcomes.
          </p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSubmit} className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search keywords, assumptions, alternatives..."
            className="w-full px-5 py-3.5 pl-12 text-sm rounded-2xl bg-white dark:bg-[#121214] border border-neutral-200/80 dark:border-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-400 shadow-sm"
          />
          <SearchIcon className="w-4 h-4 text-neutral-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <button
            type="submit"
            className="apple-button-primary !py-2 !px-4 !text-xs absolute right-2.5 top-1/2 -translate-y-1/2"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Search'}
          </button>
        </form>

        {/* Results */}
        <div className="space-y-4 pt-2">
          {loading && (
            <div className="py-12 text-center text-xs font-mono text-neutral-400">
              Scanning historical records...
            </div>
          )}

          {!loading && hasSearched && results.length === 0 && (
            <div className="py-16 text-center space-y-2">
              <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                No matching decisions found
              </p>
              <p className="text-xs text-neutral-400">
                Try searching by different keywords, premises, or categories.
              </p>
            </div>
          )}

          {!loading &&
            results.map((decision) => (
              <Link
                key={decision.id}
                href={`/decisions/${decision.id}`}
                className="block p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#121214] border border-neutral-200/80 dark:border-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-600 transition-all shadow-sm group"
              >
                <div className="flex items-center justify-between text-xs font-mono text-neutral-400 mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-semibold text-neutral-900 dark:text-neutral-100">
                      DECISION #{String(decision.number).padStart(3, '0')}
                    </span>
                    <span>•</span>
                    <span className="capitalize">{decision.category}</span>
                    {decision.status === 'locked' && (
                      <span className="flex items-center text-neutral-500">
                        <Lock className="w-2.5 h-2.5 mr-0.5" />
                        Locked
                      </span>
                    )}
                  </div>
                  <span className="flex items-center group-hover:translate-x-0.5 transition-transform text-neutral-600 dark:text-neutral-300">
                    <span>Inspect</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </span>
                </div>

                <h3 className="text-base font-semibold text-neutral-900 dark:text-neutral-100 group-hover:text-neutral-600 dark:group-hover:text-neutral-300 transition-colors">
                  {decision.title}
                </h3>
                <p className="text-xs text-neutral-500 line-clamp-2 mt-1.5 leading-relaxed">
                  {decision.reasoning}
                </p>
              </Link>
            ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center font-mono text-xs text-neutral-400">Loading search...</div>}>
      <SearchContent />
    </Suspense>
  );
}
