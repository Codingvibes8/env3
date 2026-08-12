'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Lock, 
  Plus, 
  Search, 
  Key, 
  GitCompare, 
  Users, 
  Activity, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  ShieldCheck, 
  FolderPlus,
  Layers,
  ChevronDown,
  Bot
} from 'lucide-react';
import { useStore } from '@/src/lib/store';
import { ActiveTab } from '@/src/lib/types';
import { toast } from 'sonner';

interface DashboardShellProps {
  children: React.ReactNode;
  onOpenNewSecretModal: () => void;
}

export const DashboardShell: React.FC<DashboardShellProps> = ({
  children,
  onOpenNewSecretModal,
}) => {
  const {
    projects,
    activeProjectId,
    setActiveProject,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    user,
    logout,
    createProject,
    secrets,
    globalSecrets,
  } = useStore();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const [newProjName, setNewProjName] = useState('');
  const [newProjDesc, setNewProjDesc] = useState('');

  const activeProject = projects.find((p) => p.id === activeProjectId) || projects[0];
  const activeSecrets = secrets[activeProjectId] || [];

  const navItems: { id: ActiveTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'secrets', label: 'Secrets', icon: Key },
    { id: 'diff', label: 'Diff & Compare', icon: GitCompare },
    { id: 'team', label: 'Team', icon: Users },
    { id: 'activity', label: 'Audit Trail', icon: Activity },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleCreateProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjName.trim()) {
      toast.error('Please enter a project name');
      return;
    }
    createProject(newProjName, newProjDesc);
    toast.success(`Project "${newProjName}" created!`);
    setNewProjName('');
    setNewProjDesc('');
    setIsNewProjectModalOpen(false);
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[oklch(0.20_0.006_240)] border-r border-zinc-800/80 w-64 p-4 text-zinc-300">
      {/* Brand Header */}
      <div className="flex items-center gap-3 px-2 py-3 mb-4">
        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 emerald-glow-sm">
          <Lock className="w-4 h-4" />
        </div>
        <div className="flex flex-col">
          <span className="font-bold text-sm text-white tracking-tight">EnvVault</span>
          <span className="text-[10px] font-mono text-emerald-400">Enterprise v2</span>
        </div>
      </div>

      {/* Project Switcher */}
      <div className="mb-6 space-y-2">
        <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500 uppercase font-semibold px-2">
          <span>Active Project</span>
          <span className="text-zinc-600">{projects.length} workspace{projects.length > 1 ? 's' : ''}</span>
        </div>
        <div className="space-y-1">
          {projects.map((p) => {
            const secretCount = (secrets[p.id] || []).length;
            const isSelected = activeTab !== 'agent-harness' && p.id === activeProjectId;
            return (
              <button
                key={p.id}
                onClick={() => {
                  setActiveProject(p.id);
                  if (activeTab === 'agent-harness') {
                    setActiveTab('secrets');
                  }
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full p-2.5 rounded-xl border text-left transition-all flex items-center gap-3 cursor-pointer ${
                  isSelected
                    ? 'bg-zinc-950 border-emerald-500/50 shadow-sm'
                    : 'bg-transparent border-transparent hover:bg-zinc-800/50 hover:border-zinc-800'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                    isSelected
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-zinc-800 text-zinc-400'
                  }`}
                >
                  {p.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-white truncate">{p.name}</div>
                  <div className="text-[10px] text-zinc-400 font-mono truncate">
                    {secretCount} secret{secretCount !== 1 ? 's' : ''}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* New Project Dashed Button */}
        <button
          onClick={() => setIsNewProjectModalOpen(true)}
          className="w-full p-2 rounded-xl border border-dashed border-zinc-700 hover:border-emerald-500/50 hover:bg-emerald-500/5 text-zinc-400 hover:text-emerald-400 text-xs font-medium transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <FolderPlus className="w-4 h-4" /> New project
        </button>
      </div>

      {/* Global Config / Agent Harness */}
      <div className="mb-6 space-y-2">
        <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500 uppercase font-semibold px-2">
          <span>Global Vault</span>
        </div>
        <button
          onClick={() => {
            setActiveTab('agent-harness');
            setIsMobileMenuOpen(false);
          }}
          className={`w-full p-2.5 rounded-xl border text-left transition-all flex items-center gap-3 cursor-pointer ${
            activeTab === 'agent-harness'
              ? 'bg-zinc-950 border-emerald-500/50 shadow-sm text-white font-semibold'
              : 'bg-transparent border-transparent hover:bg-zinc-800/50 hover:border-zinc-800 text-zinc-400'
          }`}
        >
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
              activeTab === 'agent-harness'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-zinc-800 text-zinc-400'
            }`}
          >
            <Bot className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-semibold truncate">Agent & LLM Harness</div>
            <div className="text-[10px] font-mono truncate">
              {globalSecrets.length} global variables
            </div>
          </div>
        </button>
      </div>

      {/* Navigation Links */}
      <div className="space-y-1 mb-auto">
        <div className="text-[11px] font-mono text-zinc-500 uppercase font-semibold px-2 mb-2">
          Workspace Navigation
        </div>
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/30'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/40'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Info Card */}
      <div className="p-3 rounded-xl bg-zinc-950/60 border border-zinc-800 mb-4 text-[11px] space-y-1.5 font-mono">
        <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
          <ShieldCheck className="w-3.5 h-3.5" /> Supabase RLS Protected
        </div>
        <p className="text-zinc-400 text-[10px] leading-relaxed">
          Queries scoped strictly by PostgreSQL Row Level Security.
        </p>
      </div>

      {/* User Info & Logout */}
      <div className="pt-3 border-t border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-xs flex items-center justify-center border border-emerald-500/30">
            {user?.name.charAt(0) || 'A'}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white truncate">{user?.name || 'Alex Rivera'}</div>
            <div className="text-[10px] text-zinc-400 truncate font-mono">{user?.email || 'you@envvault.dev'}</div>
          </div>
        </div>

        <button
          onClick={logout}
          title="Sign Out"
          className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[oklch(0.16_0.005_240)] text-zinc-100 flex flex-col lg:flex-row">
      {/* Desktop Sidebar (Fixed 256px wide) */}
      <aside className="hidden lg:block w-64 fixed inset-y-0 z-30">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer (Framer Motion) */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="lg:hidden fixed inset-0 bg-black/70 backdrop-blur-sm z-40"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="lg:hidden fixed inset-y-0 left-0 z-50 w-72"
            >
              {SidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Shell Layout */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 min-h-screen">
        {/* Topbar Navigation */}
        <header className="sticky top-0 z-20 bg-[oklch(0.16_0.005_240)]/90 backdrop-blur-md border-b border-zinc-800/80 px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {/* Hamburger button for mobile */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Breadcrumb Header */}
            <div className="flex items-center gap-2 text-xs font-mono min-w-0">
              {activeTab === 'agent-harness' ? (
                <>
                  <span className="text-zinc-500 hidden sm:inline">Global</span>
                  <span className="text-zinc-600 hidden sm:inline">/</span>
                  <span className="text-white font-semibold truncate">Agent & LLM Harness</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] border border-emerald-500/20 font-sans">
                    {globalSecrets.length} variables
                  </span>
                </>
              ) : (
                <>
                  <span className="text-zinc-500 hidden sm:inline">Projects</span>
                  <span className="text-zinc-600 hidden sm:inline">/</span>
                  <span className="text-white font-semibold truncate">{activeProject?.name}</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] border border-emerald-500/20 font-sans">
                    {activeSecrets.length} secrets
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Desktop Search Bar */}
            <div className="hidden sm:block relative w-64">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search secrets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/40 transition-colors font-mono"
              />
            </div>

            {/* New Secret CTA */}
            {activeTab !== 'agent-harness' && (
              <button
                onClick={onOpenNewSecretModal}
                className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs transition-all shadow-md shadow-emerald-500/20 flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> <span className="hidden sm:inline">New secret</span><span className="sm:hidden">Add</span>
              </button>
            )}
          </div>
        </header>

        {/* Mobile Search Row below Topbar */}
        <div className="sm:hidden px-4 pt-3 pb-1 border-b border-zinc-800/60">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search secrets by key..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none font-mono"
            />
          </div>
        </div>

        {/* Page Content Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* New Project Modal */}
      {isNewProjectModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[oklch(0.20_0.006_240)] border border-zinc-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-emerald-400" /> Create New Project
              </h3>
              <button
                onClick={() => setIsNewProjectModalOpen(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProjectSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Project Name
                </label>
                <input
                  type="text"
                  required
                  value={newProjName}
                  onChange={(e) => setNewProjName(e.target.value)}
                  placeholder="e.g. Authentication Service"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={newProjDesc}
                  onChange={(e) => setNewProjDesc(e.target.value)}
                  placeholder="Brief description of microservice or app..."
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewProjectModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold"
                >
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
