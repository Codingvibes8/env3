'use client';

import React, { useState, useEffect } from 'react';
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

export default function Home() {
  const { viewState, activeTab, initSupabase } = useStore();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  useEffect(() => {
    initSupabase();
  }, [initSupabase]);

  if (viewState === 'landing') {
    return <LandingPage />;
  }

  if (viewState === 'auth') {
    return <AuthPage />;
  }

  return (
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
  );
}

