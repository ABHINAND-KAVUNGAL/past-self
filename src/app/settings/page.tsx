'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useAuth } from '@/lib/auth/auth-context';
import { Shield, Key, User as UserIcon, LogOut, Check, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function SettingsPage() {
  const { user, loading, logout, refreshUser } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [passwordMsg, setPasswordMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Sync state when user is loaded
  React.useEffect(() => {
    if (user) {
      setName(user.name);
    }
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FBFBFD] dark:bg-black">
        <Navbar />
        <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-16 text-center text-sm font-mono text-neutral-400">
          Loading archive settings...
        </main>
        <Footer />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FBFBFD] dark:bg-black">
        <Navbar />
        <main className="flex-1 max-w-md w-full mx-auto px-6 py-24 text-center space-y-4">
          <h2 className="text-2xl font-semibold">Sign in required</h2>
          <p className="text-sm text-neutral-500">Please sign in to access your settings.</p>
          <Link href="/login" className="apple-button-primary">
            Sign In
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const handleUpdateName = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Failed to update name.');
      } else {
        setProfileMsg('Name updated successfully.');
        refreshUser();
      }
    } catch {
      setErrorMsg('Network error.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPassword(true);
    setPasswordMsg(null);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Failed to update password.');
      } else {
        setPasswordMsg('Password changed successfully.');
        setCurrentPassword('');
        setNewPassword('');
      }
    } catch {
      setErrorMsg('Network error.');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFBFD] dark:bg-black text-[#1D1D1F] dark:text-[#F5F5F7]">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-6 sm:px-8 py-10 sm:py-16 space-y-12 animate-fade-in">
        <div className="border-b border-neutral-200/80 dark:border-neutral-800 pb-6">
          <span className="text-xs font-mono uppercase tracking-widest text-neutral-400">
            Preferences & Security
          </span>
          <h1 className="text-3xl font-semibold tracking-tight mt-1">Archive Settings</h1>
          <p className="text-sm text-neutral-500 mt-1">
            Manage your credentials and portable decision records.
          </p>
        </div>

        {errorMsg && (
          <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200/80 dark:border-red-900/60 text-xs text-red-800 dark:text-red-300">
            {errorMsg}
          </div>
        )}

        {/* Section 1: Profile Information */}
        <div className="bg-white dark:bg-[#121214] border border-neutral-200/80 dark:border-neutral-800 rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center space-x-3 pb-4 border-b border-neutral-100 dark:border-neutral-800">
            <UserIcon className="w-5 h-5 text-neutral-500" />
            <h2 className="text-base font-semibold">Account Profile</h2>
          </div>

          <form onSubmit={handleUpdateName} className="space-y-4 max-w-md">
            <div>
              <label className="block text-xs font-mono uppercase text-neutral-400 mb-1.5">
                Email Address (Permanent Identifier)
              </label>
              <input
                type="text"
                disabled
                value={user.email}
                className="w-full px-4 py-2.5 text-sm rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase text-neutral-400 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-4 py-2.5 text-sm rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-400"
              />
            </div>

            {profileMsg && (
              <p className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center space-x-1">
                <Check className="w-3.5 h-3.5" />
                <span>{profileMsg}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={savingProfile}
              className="apple-button-primary !py-2 !px-4 !text-xs"
            >
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </div>

        {/* Section 2: Change Password */}
        <div className="bg-white dark:bg-[#121214] border border-neutral-200/80 dark:border-neutral-800 rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center space-x-3 pb-4 border-b border-neutral-100 dark:border-neutral-800">
            <Key className="w-5 h-5 text-neutral-500" />
            <h2 className="text-base font-semibold">Security & Password</h2>
          </div>

          <form onSubmit={handleUpdatePassword} className="space-y-4 max-w-md">
            <div>
              <label className="block text-xs font-mono uppercase text-neutral-400 mb-1.5">
                Current Password
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                className="w-full px-4 py-2.5 text-sm rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-400"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase text-neutral-400 mb-1.5">
                New Password (minimum 8 characters)
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                className="w-full px-4 py-2.5 text-sm rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-400"
              />
            </div>

            {passwordMsg && (
              <p className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center space-x-1">
                <Check className="w-3.5 h-3.5" />
                <span>{passwordMsg}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={savingPassword}
              className="apple-button-primary !py-2 !px-4 !text-xs"
            >
              {savingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>

        {/* Section 3: Epistemic Integrity & Engine Status */}
        <div className="bg-white dark:bg-[#121214] border border-neutral-200/80 dark:border-neutral-800 rounded-3xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center space-x-3 pb-4 border-b border-neutral-100 dark:border-neutral-800">
            <Shield className="w-5 h-5 text-neutral-500" />
            <h2 className="text-base font-semibold">Epistemic Engine Configuration</h2>
          </div>

          <p className="text-xs text-neutral-500 leading-relaxed max-w-xl">
            PAST SELF is designed to help reduce hindsight bias. The reasoning engine strictly
            distinguishes verified historical convictions from speculative post-hoc interpretations.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono pt-2">
            <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200/60 dark:border-neutral-800">
              <span className="text-neutral-400 block text-[10px] uppercase">Engine Mode</span>
              <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                Deterministic Grounded Heuristic
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200/60 dark:border-neutral-800">
              <span className="text-neutral-400 block text-[10px] uppercase">Telemetry & Privacy</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                Depends on deployment and provider
              </span>
            </div>
          </div>
        </div>

        <section className="bg-white dark:bg-[#121214] border border-neutral-200 dark:border-neutral-800 rounded-3xl p-6 sm:p-8 space-y-4">
          <h2 className="text-base font-semibold">Your decision archive</h2>
          <p className="text-sm text-neutral-500">Download your decisions and verification snapshots as JSON. This file is not encrypted and excludes chat history. Keep it private.</p>
          <a href="/api/export" download className="apple-button-primary inline-flex">Download archive</a>
        </section>
        {/* Section 4: Sign Out */}
        <div className="flex items-center justify-between p-6 rounded-3xl border border-neutral-200/80 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/30">
          <div>
            <h3 className="text-sm font-semibold">Sign Out</h3>
            <p className="text-xs text-neutral-500">End your active session on this device.</p>
          </div>
          <button
            onClick={() => logout()}
            className="px-4 py-2 rounded-full border border-neutral-300 dark:border-neutral-700 text-xs font-medium hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors flex items-center space-x-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </main>

      <Footer />
    </div>
  );
}
