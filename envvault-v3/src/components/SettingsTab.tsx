'use client';

import React, { useState } from 'react';
import { 
  Settings, 
  Copy, 
  Check, 
  AlertTriangle, 
  Globe, 
  Key, 
  Save, 
  Archive, 
  Trash2 
} from 'lucide-react';
import { useStore } from '@/src/lib/store';
import { toast } from 'sonner';

export const SettingsTab: React.FC = () => {
  const { projects, activeProjectId, updateProject } = useStore();
  const activeProject = projects.find((p) => p.id === activeProjectId) || projects[0];

  const [projName, setProjName] = useState(activeProject?.name || '');
  const [projSlug, setProjSlug] = useState(activeProject?.slug || '');
  const [webhookUrl, setWebhookUrl] = useState(activeProject?.webhookUrl || '');
  const [copiedToken, setCopiedToken] = useState(false);

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projName.trim() || !projSlug.trim()) {
      toast.error('Project name and slug are required');
      return;
    }
    updateProject(activeProjectId, projName.trim(), projSlug.trim(), webhookUrl.trim());
    toast.success('Project settings saved successfully');
  };

  const handleCopyApiToken = () => {
    if (!activeProject?.apiToken) return;
    navigator.clipboard.writeText(activeProject.apiToken);
    setCopiedToken(true);
    toast.success('Project API token copied to clipboard');
    setTimeout(() => setCopiedToken(false), 2000);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="pb-6 border-b border-zinc-800/80">
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
          <Settings className="w-6 h-6 text-emerald-400" /> Project Settings
        </h1>
        <p className="text-xs text-zinc-400 mt-1">
          Configure API credentials, webhook integrations, and workspace parameters.
        </p>
      </div>

      {/* General Settings */}
      <form onSubmit={handleSaveGeneral} className="p-6 rounded-2xl bg-[oklch(0.20_0.006_240)] border border-zinc-800 space-y-4">
        <h3 className="text-base font-bold text-white">General Configuration</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1">Project Name</label>
            <input
              type="text"
              required
              value={projName}
              onChange={(e) => setProjName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-emerald-500/60"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1">Project Slug (URL Safe)</label>
            <input
              type="text"
              required
              value={projSlug}
              onChange={(e) => setProjSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-'))}
              className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-mono text-emerald-400 focus:outline-none focus:border-emerald-500/60"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1">Created Date</label>
          <input
            type="text"
            disabled
            value={new Date(activeProject?.createdAt || '').toLocaleString()}
            className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-mono text-zinc-500 disabled:opacity-60"
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold flex items-center gap-1.5 transition-all shadow-md shadow-emerald-500/20"
          >
            <Save className="w-4 h-4" /> Save Changes
          </button>
        </div>
      </form>

      {/* API Access & Webhooks */}
      <div className="p-6 rounded-2xl bg-[oklch(0.20_0.006_240)] border border-zinc-800 space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Key className="w-4 h-4 text-emerald-400" /> API Access & Webhooks
        </h3>

        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1">Project Read-Only API Token</label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={activeProject?.apiToken}
              className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-mono text-zinc-400 focus:outline-none"
            />
            <button
              onClick={handleCopyApiToken}
              className="px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-xs font-medium flex items-center gap-1.5 transition-colors"
            >
              {copiedToken ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copiedToken ? 'Copied' : 'Copy'}
            </button>
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">
            Used by CLI tool <code className="text-emerald-400">npx envvault pull</code> or SDK calls to authenticate.
          </p>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-emerald-400" /> Webhook Deployment Endpoint
          </label>
          <input
            type="url"
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.target.value)}
            placeholder="https://api.yourdomain.com/webhooks/env-update"
            className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-mono text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500/60"
          />
        </div>
      </div>

      {/* Danger Zone */}
      <div className="p-6 rounded-2xl bg-rose-500/5 border border-rose-500/30 space-y-4">
        <h3 className="text-base font-bold text-rose-400 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" /> Danger Zone
        </h3>
        <p className="text-xs text-zinc-400">
          Irreversible actions. Deleting a project will remove all encrypted variables and audit logs across all environments.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
          <button
            disabled
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 text-xs font-semibold cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Archive className="w-4 h-4" /> Archive Project (Disabled in Demo)
          </button>

          <button
            disabled
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400/50 text-xs font-semibold cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Trash2 className="w-4 h-4" /> Delete Project (Disabled in Demo)
          </button>
        </div>
      </div>
    </div>
  );
};
