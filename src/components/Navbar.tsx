'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, Plus, Menu, X, Settings, LogOut, User as UserIcon } from 'lucide-react';
import { useDecisions } from '@/lib/store';
import { useAuth } from '@/lib/auth/auth-context';
import SearchModal from './SearchModal';

export default function Navbar() {
  const pathname = usePathname();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { hasDemoData, clearSampleData } = useDecisions();
  const { user, logout, loading: authLoading } = useAuth();
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Keyboard shortcut Cmd+K or Ctrl+K for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close user menu on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinks = [
    { label: 'Journal', href: '/app/journal' },
    { label: 'Decisions', href: '/dashboard' },
    { label: 'Calibration', href: '/app/calibration' },
    { label: 'Insights & DNA', href: '/insights' },
  ];

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 ${
          scrolled
            ? 'bg-white/90 dark:bg-black/90 backdrop-blur-md border-b border-neutral-200/60 dark:border-neutral-800/60 py-3 shadow-apple-sm'
            : 'bg-transparent py-4'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 sm:px-8 flex items-center justify-between">
          {/* Brand */}
          <div className="flex items-center space-x-4">
            <Link
              href="/"
              className="text-base sm:text-lg font-semibold tracking-tighter text-neutral-900 dark:text-neutral-100 hover:opacity-85 transition-opacity"
            >
              PAST SELF
            </Link>

            {hasDemoData && (
              <div className="hidden lg:flex items-center space-x-2 text-[10px] font-mono px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                <span>SAMPLE RECORDS ACTIVE</span>
                <button
                  onClick={() => {
                    if (confirm('Remove all sample records and keep only your own decisions?')) {
                      clearSampleData();
                    }
                  }}
                  className="underline hover:text-amber-950 dark:hover:text-white ml-1 font-semibold"
                >
                  Clear
                </button>
              </div>
            )}
          </div>

          {/* Desktop Center Links */}
          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium tracking-tight text-neutral-600 dark:text-neutral-300">
            {navLinks.map((link) => {
              const isActive =
                pathname === link.href ||
                (link.href === '/dashboard' && pathname === '/app') ||
                (link.href === '/insights' && pathname === '/app/patterns');
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`transition-colors hover:text-neutral-950 dark:hover:text-white ${
                    isActive ? 'text-neutral-950 dark:text-white font-semibold' : ''
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setIsSearchOpen(true)}
              className="flex items-center space-x-2 text-xs text-neutral-500 dark:text-neutral-400 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200/70 dark:hover:bg-neutral-700 px-3 py-1.5 rounded-full border border-neutral-200/60 dark:border-neutral-700/60 transition-all"
              title="Search Decisions (Cmd+K)"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden sm:inline font-mono text-[10px] bg-white dark:bg-neutral-900 px-1 py-0.5 rounded shadow-sm">
                ⌘K
              </kbd>
            </button>

            <Link
              href="/decisions/new"
              className="apple-button-primary !py-1.5 !px-4 !text-xs sm:!text-sm flex items-center space-x-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>New Decision</span>
            </Link>

            {/* Auth status & user menu */}
            {!authLoading && (
              <>
                {user ? (
                  <div className="relative" ref={userMenuRef}>
                    <button
                      onClick={() => setUserMenuOpen((prev) => !prev)}
                      className="w-8 h-8 rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-xs font-semibold flex items-center justify-center hover:opacity-90 transition-opacity focus:outline-none focus:ring-2 focus:ring-neutral-400"
                      aria-label="User menu"
                    >
                      {userInitial}
                    </button>

                    {userMenuOpen && (
                      <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#121214] border border-neutral-200/80 dark:border-neutral-800 rounded-2xl p-2 shadow-xl animate-fade-in z-50">
                        <div className="px-3 py-2 border-b border-neutral-100 dark:border-neutral-800">
                          <p className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                            {user.name}
                          </p>
                          <p className="text-[11px] text-neutral-400 truncate">{user.email}</p>
                        </div>

                        <div className="py-1 space-y-0.5">
                          <Link
                            href="/settings"
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center space-x-2 px-3 py-1.5 text-xs text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800/80 rounded-xl transition-colors"
                          >
                            <Settings className="w-3.5 h-3.5" />
                            <span>Archive Settings</span>
                          </Link>
                          <button
                            onClick={() => {
                              setUserMenuOpen(false);
                              logout();
                            }}
                            className="w-full flex items-center space-x-2 px-3 py-1.5 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl transition-colors text-left"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            <span>Sign Out</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    href="/login"
                    className="text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white px-3 py-1.5 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  >
                    Sign In
                  </Link>
                )}
              </>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-1.5 text-neutral-600 dark:text-neutral-300"
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white dark:bg-black border-b border-neutral-200 dark:border-neutral-800 px-6 py-4 space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block text-base font-medium text-neutral-800 dark:text-neutral-200 py-1"
              >
                {link.label}
              </Link>
            ))}

            <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 space-y-2">
              {user ? (
                <>
                  <div className="text-xs text-neutral-500 py-1">
                    Signed in as <span className="font-semibold text-neutral-800 dark:text-neutral-200">{user.email}</span>
                  </div>
                  <Link
                    href="/settings"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-sm text-neutral-700 dark:text-neutral-300 py-1"
                  >
                    Archive Settings
                  </Link>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logout();
                    }}
                    className="block text-sm text-rose-600 py-1 text-left w-full"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-sm font-medium text-neutral-900 dark:text-white py-1"
                >
                  Sign In
                </Link>
              )}
            </div>

            {hasDemoData && (
              <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs font-mono text-amber-700 dark:text-amber-400">
                <span>Sample Records Active</span>
                <button
                  onClick={() => {
                    clearSampleData();
                    setMobileMenuOpen(false);
                  }}
                  className="underline font-semibold"
                >
                  Clear Demo Data
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Global Search Modal */}
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
}
