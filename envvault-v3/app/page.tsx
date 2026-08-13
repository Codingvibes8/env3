'use client';

import React, { useState, useEffect, ErrorInfo } from 'react';
import { useStore } from '@/src/lib/store';
import { LandingPage } from '@/src/components/LandingPage';
import { AuthPage } from '@/src/components/AuthPage';
import { DashboardShell } from '@/src/components/DashboardShell';
import { SecretsTab } from '@/src/components/SecretsTab';
import { DiffTab } from '@/src/components/DiffTab';
import { TeamTab } from '@/src/components/TeamTab';
import { ActivityTab } from '@/src/components/ActivityTab';
import { SettingsTab } from '@/src/components/SettingsTab';
import { AgentHarnessTab } from '@/src/components/AgentHarnessTab';
import { toast } from 'sonner';

// Error boundary component for catching React errors
class ErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode; fallback?: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    toast.error('An unexpected error occurred. Please refresh the page.');
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div className="min-h-screen bg-[oklch(0.16_0.005_240)] flex items-center justify-center p-4">
            <div className="max-w-md w-full rounded-2xl bg-[oklch(0.20_0.006_240)] border border-zinc-800 p-8 text-center shadow-2xl">
              <div className="w-16 h-16 rounded-full bg-rose-500/20 border border-rose-500/30 flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c.77.833 1.964.833 2.732 0L12 18.5l8.918-2.5c.77-.833-.192-2.5-1.732-2.5z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Something went wrong</h2>
              <p className="text-sm text-zinc-400 mb-6">
                {this.state.error?.message || 'An unexpected error occurred.'}
              </p>
              <button
                onClick={() => window.location.reload()}
                className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm transition-all shadow-md shadow-emerald-500/20"
              >
                Refresh Page
              </button>
            </div>
          </div>
        )
      );
    }
    return this.props.children;
  }
}

export default function Home() {
  const { viewState, activeTab, initSupabase } = useStore();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [initError, setInitError] = useState<Error | null>(null);

  useEffect(() => {
    try {
      initSupabase();
    } catch (error) {
      console.error('Failed to initialize Supabase:', error);
      setInitError(error as Error);
      toast.error('Failed to initialize application. Please refresh.');
    }
  }, [initSupabase]);

  // Show initialization error if it occurred
  if (initError) {
    return (
      <div className="min-h-screen bg-[oklch(0.16_0.005_240)] flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-2xl bg-[oklch(0.20_0.006_240)] border border-rose-500/30 p-8 text-center shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-rose-500/20 border border-rose-500/30 flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c.77.833 1.964.833 2.732 0L12 18.5l8.918-2.5c.77-.833-.192-2.5-1.732-2.5z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Initialization Error</h2>
          <p className="text-sm text-zinc-400 mb-6">
            {initError.message || 'Failed to initialize the application.'}
          </p>
          <div className="space-y-3">
            <button
              onClick={() => window.location.reload()}
              className="w-full px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm transition-all shadow-md shadow-emerald-500/20"
            >
              Refresh Page
            </button>
            <button
              onClick={() => {
                setInitError(null);
                window.location.href = '/';
              }}
              className="w-full px-6 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-sm transition-all"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (viewState === 'landing') {
    return <LandingPage />;
  }

  if (viewState === 'auth') {
    return <AuthPage />;
  }

  // Wrap dashboard in error boundary for graceful error handling
  return (
    <ErrorBoundary
      fallback={
        <div className="min-h-screen bg-[oklch(0.16_0.005_240)] flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-2xl bg-[oklch(0.20_0.006_240)] border border-zinc-800 p-8 text-center shadow-2xl">
            <div className="w-16 h-16 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c.77.833 1.964.833 2.732 0L12 18.5l8.918-2.5c.77-.833-.192-2.5-1.732-2.5z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-white mb-2">Dashboard Error</h2>
            <p className="text-sm text-zinc-400 mb-6">
              The dashboard encountered an error. Please try refreshing.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm transition-all shadow-md shadow-emerald-500/20"
            >
              Refresh Page
            </button>
          </div>
        </div>
      }
    >
      <DashboardShell onOpenNewSecretModal={() => setIsAddModalOpen(true)}>
        {activeTab === 'secrets' && (
          <SecretsTab
            isAddModalOpen={isAddModalOpen}
            setIsAddModalOpen={setIsAddModalOpen}
          />
        )}
        {activeTab === 'diff' && <DiffTab />}
        {activeTab === 'team' && <TeamTab />}
        {activeTab === 'activity' && <ActivityTab />}
        {activeTab === 'settings' && <SettingsTab />}
        {activeTab === 'agent-harness' && <AgentHarnessTab />}
      </DashboardShell>
    </ErrorBoundary>
  );
}

