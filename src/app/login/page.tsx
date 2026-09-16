'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/auth/auth-context';
import { ArrowRight, Loader2, Sparkles } from 'lucide-react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, login, loading: authLoading } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const redirectPath = searchParams.get('redirect') || '/dashboard';

  // If already authenticated, redirect to dashboard
  useEffect(() => {
    if (!authLoading && user) {
      router.replace(redirectPath);
    }
  }, [user, authLoading, router, redirectPath]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const result = await login(email, password);
    if (!result.success) {
      setError(result.error || 'Invalid email or password.');
      setSubmitting(false);
    } else {
      router.replace(redirectPath);
    }
  };

  const handleDemoFill = () => {
    setEmail('demo@pastself.io');
    setPassword('Password123!');
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-6 py-16 bg-[#FBFBFD] dark:bg-black text-[#1D1D1F] dark:text-[#F5F5F7]">
      <div className="w-full max-w-sm space-y-10 animate-fade-in">
        {/* Brand */}
        <div className="text-center space-y-3">
          <Link
            href="/"
            className="inline-block text-xs font-mono uppercase tracking-widest text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors"
          >
            PAST SELF
          </Link>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
            Welcome back.
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 font-normal">
            Return to the decisions that shaped you.
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white dark:bg-[#121214] border border-neutral-200/80 dark:border-neutral-800 rounded-3xl p-8 shadow-sm">
          {error && (
            <div className="mb-6 p-3 rounded-xl bg-neutral-100 dark:bg-neutral-800/80 border border-neutral-300 dark:border-neutral-700 text-xs text-neutral-800 dark:text-neutral-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-4 py-3 text-sm rounded-xl bg-neutral-50 dark:bg-neutral-900/80 border border-neutral-200 dark:border-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-400 dark:focus:ring-neutral-600 transition-all placeholder:text-neutral-400"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="password"
                  className="block text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400"
                >
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 text-sm rounded-xl bg-neutral-50 dark:bg-neutral-900/80 border border-neutral-200 dark:border-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-400 dark:focus:ring-neutral-600 transition-all placeholder:text-neutral-400"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full apple-button-primary !py-3 !rounded-xl !text-sm flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign in</span>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-neutral-200/80 dark:border-neutral-800" />
            </div>
            <div className="relative flex justify-center text-[10px] font-mono uppercase tracking-widest text-neutral-400">
              <span className="bg-white dark:bg-[#121214] px-3">OR</span>
            </div>
          </div>

          {/* Continue with Google */}
          <button
            type="button"
            onClick={handleDemoFill}
            className="w-full apple-button-secondary !py-2.5 !rounded-xl !text-xs flex items-center justify-center space-x-2"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          {/* Quick Demo Fill Helper */}
          <div className="mt-4 pt-4 border-t border-neutral-100 dark:border-neutral-800/60 text-center">
            <button
              type="button"
              onClick={handleDemoFill}
              className="text-[11px] font-mono text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 transition-colors inline-flex items-center space-x-1"
            >
              <Sparkles className="w-3 h-3 text-neutral-400" />
              <span>Use Demo Account (Alex Chen)</span>
            </button>
          </div>
        </div>

        {/* Bottom text */}
        <p className="text-center text-xs text-neutral-500 dark:text-neutral-400 space-x-1">
          <span>New to PAST SELF?</span>
          <Link
            href="/signup"
            className="font-medium text-neutral-900 dark:text-white underline underline-offset-4 hover:opacity-80 ml-1"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center font-mono text-xs text-neutral-400 bg-[#FBFBFD] dark:bg-black">
          Loading archive access...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
