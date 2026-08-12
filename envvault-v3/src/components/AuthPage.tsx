'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Mail, KeyRound, ArrowLeft, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useStore } from '@/src/lib/store';
import { toast } from 'sonner';

export const AuthPage: React.FC = () => {
  const { authMode, setAuthMode, setViewState, login, signUp, isLiveSupabase } = useStore();
  const [email, setEmail] = useState(isLiveSupabase ? '' : 'you@envvault.dev');
  const [password, setPassword] = useState(isLiveSupabase ? '' : 'demo-password');
  const [isLoading, setIsLoading] = useState(false);
  const [magicLinkSent, setMagicLinkSent] = useState(false);

  const handleOAuthLogin = async (provider: string) => {
    setIsLoading(true);
    toast.info(`Connecting to ${provider}...`);
    try {
      if (isLiveSupabase) {
        const { supabase } = await import('@/src/lib/supabase');
        if (supabase) {
          const { error } = await supabase.auth.signInWithOAuth({
            provider: provider.toLowerCase() as any,
            options: {
              redirectTo: window.location.origin
            }
          });
          if (error) throw error;
        }
      } else {
        setTimeout(() => {
          setIsLoading(false);
          login(email || 'dev@github.com');
          toast.success(`Successfully signed in with ${provider}!`);
        }, 600);
      }
    } catch (err: any) {
      toast.error(err.message || `Failed to sign in with ${provider}`);
      setIsLoading(false);
    }
  };

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter your email address');
      return;
    }
    setIsLoading(true);
    try {
      await login(email);
      setMagicLinkSent(true);
      toast.success('Magic link sent to your email!');
    } catch (err: any) {
      toast.error(err.message || 'Failed to send magic link');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please fill in both email and password');
      return;
    }
    setIsLoading(true);
    try {
      if (authMode === 'login') {
        await login(email, password);
        toast.success('Welcome back!');
      } else {
        await signUp(email, password);
        toast.success('Registration successful! Please confirm your email or log in.');
      }
    } catch (err: any) {
      toast.error(err.message || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[oklch(0.16_0.005_240)] text-zinc-100 bg-grid-pattern flex flex-col justify-between p-4 sm:p-6 lg:p-8">
      {/* Top back button & logo header */}
      <div className="max-w-md w-full mx-auto flex items-center justify-between">
        <button
          onClick={() => setViewState('landing')}
          className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-colors bg-zinc-900/60 border border-zinc-800 px-3 py-1.5 rounded-lg"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
        </button>

        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Lock className="w-4 h-4" />
          </div>
          <span className="font-bold text-sm tracking-tight text-white">EnvVault</span>
        </div>
      </div>

      {/* Main Auth Card */}
      <div className="my-auto py-8">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="max-w-md w-full mx-auto rounded-2xl bg-[oklch(0.20_0.006_240)] border border-zinc-800 p-6 sm:p-8 shadow-2xl emerald-glow-sm relative overflow-hidden"
        >
          <div className="text-center mb-6">
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              {authMode === 'login' ? 'Sign in to EnvVault' : 'Create your account'}
            </h1>
            <p className="text-xs text-zinc-400 mt-1.5">
              {authMode === 'login'
                ? 'Access your encrypted project environment variables'
                : 'Start securing your team secrets in minutes'}
            </p>
          </div>

          {/* Switch Mode Tabs */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-zinc-950/80 border border-zinc-800 mb-6 text-xs font-medium">
            <button
              type="button"
              onClick={() => { setAuthMode('login'); setMagicLinkSent(false); }}
              className={`py-2 rounded-lg transition-all ${
                authMode === 'login'
                  ? 'bg-zinc-800 text-white font-semibold shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setAuthMode('signup'); setMagicLinkSent(false); }}
              className={`py-2 rounded-lg transition-all ${
                authMode === 'signup'
                  ? 'bg-zinc-800 text-white font-semibold shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Social Auth Buttons */}
          <div className="space-y-2.5">
            <button
              type="button"
              disabled={isLoading}
              onClick={() => handleOAuthLogin('GitHub')}
              className="w-full py-2.5 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              <svg className="w-4 h-4 fill-current text-zinc-300" viewBox="0 0 24 24">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
              </svg>
              Continue with GitHub
            </button>
          </div>

          <div className="relative my-6 text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-zinc-800" />
            </div>
            <span className="relative bg-[oklch(0.20_0.006_240)] px-3 text-[11px] font-mono text-zinc-500 uppercase tracking-wider">
              Or with email
            </span>
          </div>

          {/* Magic Link Feedback */}
          {magicLinkSent ? (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
              <div className="text-sm font-bold text-white">Check your email</div>
              <p className="text-xs text-zinc-300">
                We sent a magic sign-in link to <span className="font-mono text-emerald-400">{email}</span>.
              </p>
              {!isLiveSupabase && (
                <button
                  onClick={() => login(email)}
                  className="mt-2 text-xs font-mono text-emerald-400 underline hover:text-emerald-300 block text-center w-full"
                >
                  (Demo mode: Click here to instantly simulate opening magic link)
                </button>
              )}
            </div>
          ) : (
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@envvault.dev"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/40 transition-colors font-mono"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-medium text-zinc-300">
                    Password
                  </label>
                  {authMode === 'login' && (
                    <button
                      type="button"
                      onClick={handleMagicLink}
                      className="text-[11px] text-emerald-400 hover:underline"
                    >
                      Send Magic Link instead?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/40 transition-colors font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs transition-all emerald-glow disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
              >
                {isLoading ? (
                  <span className="animate-pulse font-mono">Authenticating...</span>
                ) : authMode === 'login' ? (
                  'Sign In'
                ) : (
                  'Create Account'
                )}
              </button>
            </form>
          )}

          {/* Demo Mode Hint */}
          <div className="mt-6 pt-4 border-t border-zinc-800 text-center">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-zinc-400 bg-zinc-950 px-3 py-1 rounded-full border border-zinc-800">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Demo Mode: any credentials will sign you in
            </div>
          </div>
        </motion.div>
      </div>

      <div className="text-center text-xs text-zinc-500 font-mono">
        Secured with Supabase Auth & PostgreSQL Row Level Security
      </div>
    </div>
  );
};
