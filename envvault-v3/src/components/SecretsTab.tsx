'use client';

import React, { useState } from 'react';
import { 
  Key, 
  ShieldAlert, 
  Users, 
  Eye, 
  EyeOff, 
  Copy, 
  Download, 
  Plus, 
  Pencil, 
  Trash2, 
  Check, 
  Lock,
  X,
  FileCode
} from 'lucide-react';
import { useStore } from '@/src/lib/store';
import { Environment, Secret } from '@/src/lib/types';
import { toast } from 'sonner';

interface SecretsTabProps {
  isAddModalOpen: boolean;
  setIsAddModalOpen: (open: boolean) => void;
}

export const SecretsTab: React.FC<SecretsTabProps> = ({
  isAddModalOpen,
  setIsAddModalOpen,
}) => {
  const {
    projects,
    activeProjectId,
    activeEnvironment,
    setActiveEnvironment,
    secrets,
    searchQuery,
    addSecret,
    updateSecret,
    deleteSecret,
    teamMembers,
  } = useStore();

  const [revealAll, setRevealAll] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [editingSecret, setEditingSecret] = useState<Secret | null>(null);
  const [deletingSecret, setDeletingSecret] = useState<Secret | null>(null);

  // Form State for Dialog
  const [keyInput, setKeyInput] = useState('');
  const [devVal, setDevVal] = useState('');
  const [stgVal, setStgVal] = useState('');
  const [prodVal, setProdVal] = useState('');
  const [isSensitive, setIsSensitive] = useState(false);
  const [noteInput, setNoteInput] = useState('');

  const activeProject = projects.find((p) => p.id === activeProjectId) || projects[0];
  const projectSecrets = secrets[activeProjectId] || [];
  const projectMembers = teamMembers[activeProjectId] || [];

  // Filtered Secrets
  const filteredSecrets = projectSecrets.filter((s) =>
    s.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (s.note && s.note.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const secretsWithEnvCount = projectSecrets.filter(
    (s) => Boolean(s.values[activeEnvironment])
  ).length;

  const sensitiveCount = projectSecrets.filter((s) => s.isSensitive).length;

  const toggleRevealSecret = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyValue = (val: string, keyName: string) => {
    if (!val) {
      toast.error(`No value set for ${keyName} in ${activeEnvironment}`);
      return;
    }
    navigator.clipboard.writeText(val);
    toast.success(`Copied ${keyName} to clipboard!`);
  };

  const handleCopyDotEnv = () => {
    const envLines = projectSecrets
      .map((s) => {
        const val = s.values[activeEnvironment];
        return val !== undefined && val !== '' ? `${s.key}=${val}` : null;
      })
      .filter(Boolean)
      .join('\n');

    if (!envLines) {
      toast.error(`No active secrets found for ${activeEnvironment}`);
      return;
    }

    navigator.clipboard.writeText(envLines);
    toast.success(`Copied .env.${activeEnvironment} file contents!`);
  };

  const handleDownloadDotEnv = () => {
    const envLines = projectSecrets
      .map((s) => {
        const val = s.values[activeEnvironment];
        return val !== undefined && val !== '' ? `${s.key}=${val}` : null;
      })
      .filter(Boolean)
      .join('\n');

    const blob = new Blob([envLines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `.env.${activeEnvironment}`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`Downloaded .env.${activeEnvironment}`);
  };

  // Open Dialog for Add vs Edit
  const openAddModal = () => {
    setEditingSecret(null);
    setKeyInput('');
    setDevVal('');
    setStgVal('');
    setProdVal('');
    setIsSensitive(false);
    setNoteInput('');
    setIsAddModalOpen(true);
  };

  const openEditModal = (secret: Secret) => {
    setEditingSecret(secret);
    setKeyInput(secret.key);
    setDevVal(secret.values.development || '');
    setStgVal(secret.values.staging || '');
    setProdVal(secret.values.production || '');
    setIsSensitive(secret.isSensitive);
    setNoteInput(secret.note || '');
    setIsAddModalOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formattedKey = keyInput.trim().toUpperCase().replace(/[^A_Z0-9_]/g, '_');
    
    if (!formattedKey) {
      toast.error('Secret key name is required');
      return;
    }

    const valuesObj = {
      development: devVal.trim() || undefined,
      staging: stgVal.trim() || undefined,
      production: prodVal.trim() || undefined,
    };

    if (editingSecret) {
      updateSecret(editingSecret.id, {
        values: valuesObj,
        isSensitive,
        note: noteInput.trim() || undefined,
      });
      toast.success(`Updated secret ${formattedKey}`);
    } else {
      addSecret({
        key: formattedKey,
        values: valuesObj,
        isSensitive,
        note: noteInput.trim() || undefined,
      });
      toast.success(`Added secret ${formattedKey}`);
    }

    setIsAddModalOpen(false);
  };

  const handleDeleteConfirm = () => {
    if (deletingSecret) {
      deleteSecret(deletingSecret.id);
      toast.success(`Deleted secret ${deletingSecret.key}`);
      setDeletingSecret(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Environment Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-800/80">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            {activeProject?.name}
          </h1>
          <p className="text-xs text-zinc-400 mt-1">{activeProject?.description}</p>
        </div>

        <div className="flex items-center gap-3">
          {/* Environment Switcher */}
          <div className="flex items-center p-1 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-mono">
            {(['development', 'staging', 'production'] as Environment[]).map((env) => {
              const isActive = activeEnvironment === env;
              const dotColor =
                env === 'development'
                  ? 'bg-emerald-400'
                  : env === 'staging'
                  ? 'bg-amber-400'
                  : 'bg-rose-400';

              return (
                <button
                  key={env}
                  onClick={() => setActiveEnvironment(env)}
                  className={`px-3 py-1.5 rounded-lg flex items-center gap-2 transition-all capitalize ${
                    isActive
                      ? 'bg-zinc-800 text-white font-semibold shadow-sm'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${dotColor}`} />
                  {env}
                </button>
              );
            })}
          </div>

          <button
            onClick={openAddModal}
            className="hidden sm:flex px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs transition-all shadow-md shadow-emerald-500/20 items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> New secret
          </button>
        </div>
      </div>

      {/* Stat Row Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-[oklch(0.20_0.006_240)] border border-zinc-800/80 space-y-1">
          <div className="text-[11px] font-mono text-zinc-400 flex items-center gap-1.5">
            <Key className="w-3.5 h-3.5 text-emerald-400" /> Total Secrets
          </div>
          <div className="text-2xl font-bold text-white font-mono">{projectSecrets.length}</div>
        </div>

        <div className="p-4 rounded-xl bg-[oklch(0.20_0.006_240)] border border-zinc-800/80 space-y-1">
          <div className="text-[11px] font-mono text-zinc-400 flex items-center gap-1.5">
            <FileCode className="w-3.5 h-3.5 text-amber-400" /> Active in {activeEnvironment}
          </div>
          <div className="text-2xl font-bold text-white font-mono">{secretsWithEnvCount}</div>
        </div>

        <div className="p-4 rounded-xl bg-[oklch(0.20_0.006_240)] border border-zinc-800/80 space-y-1">
          <div className="text-[11px] font-mono text-zinc-400 flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-rose-400" /> Sensitive Secrets
          </div>
          <div className="text-2xl font-bold text-white font-mono">{sensitiveCount}</div>
        </div>

        <div className="p-4 rounded-xl bg-[oklch(0.20_0.006_240)] border border-zinc-800/80 space-y-1">
          <div className="text-[11px] font-mono text-zinc-400 flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-emerald-400" /> Team Access
          </div>
          <div className="text-2xl font-bold text-white font-mono">{projectMembers.length}</div>
        </div>
      </div>

      {/* Action Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-zinc-950/60 border border-zinc-800">
        <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
          <span>Showing <strong className="text-white">{filteredSecrets.length}</strong> secrets for</span>
          <span className="px-2 py-0.5 rounded bg-zinc-800 text-emerald-400 font-semibold capitalize">
            {activeEnvironment}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setRevealAll(!revealAll)}
            className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-xs font-medium flex items-center gap-1.5 transition-colors"
          >
            {revealAll ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {revealAll ? 'Hide all values' : 'Reveal all values'}
          </button>

          <button
            onClick={handleCopyDotEnv}
            className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-xs font-medium flex items-center gap-1.5 transition-colors"
          >
            <Copy className="w-3.5 h-3.5" /> Copy .env
          </button>

          <button
            onClick={handleDownloadDotEnv}
            className="px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-medium flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> Download .env
          </button>
        </div>
      </div>

      {/* Desktop Secrets Table */}
      <div className="hidden md:block rounded-2xl bg-[oklch(0.20_0.006_240)] border border-zinc-800 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-950/40 text-[11px] font-mono text-zinc-400 uppercase tracking-wider">
              <th className="py-3 px-4">Key Name</th>
              <th className="py-3 px-4">Scope</th>
              <th className="py-3 px-4">Value ({activeEnvironment})</th>
              <th className="py-3 px-4">Updated</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60 font-mono text-xs">
            {filteredSecrets.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-12 text-center text-zinc-500 font-sans">
                  No secrets found matching your query.
                </td>
              </tr>
            ) : (
              filteredSecrets.map((secret) => {
                const val = secret.values[activeEnvironment];
                const isRevealed = revealAll || revealedIds[secret.id];
                const hasDev = Boolean(secret.values.development);
                const hasStg = Boolean(secret.values.staging);
                const hasProd = Boolean(secret.values.production);

                return (
                  <tr key={secret.id} className="hover:bg-zinc-900/40 transition-colors group">
                    <td className="py-3 px-4 font-semibold text-emerald-400">
                      <div className="flex items-center gap-2">
                        <span>{secret.key}</span>
                        {secret.isSensitive && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 font-sans">
                            Sensitive
                          </span>
                        )}
                      </div>
                      {secret.note && (
                        <div className="text-[10px] text-zinc-500 font-sans font-normal mt-0.5">
                          {secret.note}
                        </div>
                      )}
                    </td>

                    {/* Scope mini bars */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1" title="Dev | Staging | Prod active scope">
                        <span className={`w-2 h-4 rounded-xs ${hasDev ? 'bg-emerald-500' : 'bg-zinc-800'}`} />
                        <span className={`w-2 h-4 rounded-xs ${hasStg ? 'bg-amber-500' : 'bg-zinc-800'}`} />
                        <span className={`w-2 h-4 rounded-xs ${hasProd ? 'bg-rose-500' : 'bg-zinc-800'}`} />
                      </div>
                    </td>

                    {/* Value cell */}
                    <td className="py-3 px-4 max-w-xs truncate">
                      {val === undefined || val === '' ? (
                        <span className="text-zinc-600 italic font-sans text-[11px]">Unset</span>
                      ) : isRevealed ? (
                        <span className="text-zinc-200">{val}</span>
                      ) : (
                        <span className="text-zinc-500 tracking-widest">••••••••••••••••</span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-zinc-500 text-[11px] font-sans">
                      <div>{secret.updatedBy}</div>
                      <div className="text-[10px] text-zinc-600">{new Date(secret.updatedAt).toLocaleDateString()}</div>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => toggleRevealSecret(secret.id)}
                          className="p-1.5 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100"
                          title={isRevealed ? 'Hide' : 'Reveal'}
                        >
                          {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={() => handleCopyValue(val || '', secret.key)}
                          className="p-1.5 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100"
                          title="Copy value"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => openEditModal(secret)}
                          className="p-1.5 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-emerald-400"
                          title="Edit secret"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeletingSecret(secret)}
                          className="p-1.5 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-rose-400"
                          title="Delete secret"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Secrets Cards Stack */}
      <div className="md:hidden space-y-3 font-mono">
        {filteredSecrets.map((secret) => {
          const val = secret.values[activeEnvironment];
          const isRevealed = revealAll || revealedIds[secret.id];
          return (
            <div
              key={secret.id}
              className="p-4 rounded-xl bg-[oklch(0.20_0.006_240)] border border-zinc-800 space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-sm font-bold text-emerald-400 flex items-center gap-2">
                    {secret.key}
                  </div>
                  {secret.note && (
                    <div className="text-[11px] text-zinc-400 font-sans mt-0.5">{secret.note}</div>
                  )}
                </div>
                {secret.isSensitive && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 font-sans">
                    Sensitive
                  </span>
                )}
              </div>

              <div className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs flex items-center justify-between">
                <span className="truncate max-w-[200px]">
                  {val === undefined || val === '' ? (
                    <span className="text-zinc-600 italic font-sans text-[11px]">Unset</span>
                  ) : isRevealed ? (
                    <span className="text-zinc-200">{val}</span>
                  ) : (
                    <span className="text-zinc-500">••••••••••••••••</span>
                  )}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => toggleRevealSecret(secret.id)}
                    className="p-1 text-zinc-400 hover:text-white"
                  >
                    {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={() => handleCopyValue(val || '', secret.key)}
                    className="p-1 text-zinc-400 hover:text-white"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-zinc-800/80 text-[11px] text-zinc-500 font-sans">
                <span>By {secret.updatedBy}</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openEditModal(secret)}
                    className="p-1 rounded text-zinc-400 hover:text-emerald-400"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setDeletingSecret(secret)}
                    className="p-1 rounded text-zinc-400 hover:text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Secret Dialog (Key pattern to remount) */}
      {isAddModalOpen && (
        <div
          key={editingSecret ? editingSecret.id : 'new-secret-modal'}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-[oklch(0.20_0.006_240)] border border-zinc-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Key className="w-4 h-4 text-emerald-400" />
                {editingSecret ? 'Edit Environment Secret' : 'Add New Secret'}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-mono font-medium text-zinc-300 mb-1">
                  Secret Key Name (UPPER_SNAKE_CASE)
                </label>
                <input
                  type="text"
                  required
                  disabled={Boolean(editingSecret)}
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value.toUpperCase())}
                  placeholder="e.g. STRIPE_SECRET_KEY"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-mono text-emerald-400 placeholder-zinc-600 focus:outline-none focus:border-emerald-500/60 disabled:opacity-60"
                />
              </div>

              {/* Per-environment Value Inputs */}
              <div className="space-y-3 pt-2">
                <div className="text-xs font-mono text-zinc-400 uppercase">Values per Environment</div>

                <div>
                  <div className="flex items-center gap-2 mb-1 text-xs font-mono text-emerald-400">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" /> Development Value
                  </div>
                  <input
                    type="text"
                    value={devVal}
                    onChange={(e) => setDevVal(e.target.value)}
                    placeholder="dev value..."
                    className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-mono text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500/60"
                  />
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-1 text-xs font-mono text-amber-400">
                    <span className="w-2 h-2 rounded-full bg-amber-400" /> Staging Value
                  </div>
                  <input
                    type="text"
                    value={stgVal}
                    onChange={(e) => setStgVal(e.target.value)}
                    placeholder="staging value..."
                    className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-mono text-white placeholder-zinc-600 focus:outline-none focus:border-amber-500/60"
                  />
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-1 text-xs font-mono text-rose-400">
                    <span className="w-2 h-2 rounded-full bg-rose-400" /> Production Value
                  </div>
                  <input
                    type="text"
                    value={prodVal}
                    onChange={(e) => setProdVal(e.target.value)}
                    placeholder="production value..."
                    className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-mono text-white placeholder-zinc-600 focus:outline-none focus:border-rose-500/60"
                  />
                </div>
              </div>

              {/* Sensitive Checkbox */}
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="sensitiveCheck"
                  checked={isSensitive}
                  onChange={(e) => setIsSensitive(e.target.checked)}
                  className="rounded bg-zinc-950 border-zinc-800 text-emerald-500 focus:ring-emerald-500"
                />
                <label htmlFor="sensitiveCheck" className="text-xs text-zinc-300 font-medium">
                  Mark as High Sensitivity (Requires admin confirmation to reveal)
                </label>
              </div>

              {/* Note Input */}
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Developer Note / Description
                </label>
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="e.g. Primary database connection string"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold"
                >
                  {editingSecret ? 'Save Changes' : 'Add Secret'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation AlertDialog */}
      {deletingSecret && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[oklch(0.20_0.006_240)] border border-rose-500/40 rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <div className="text-center space-y-2">
              <div className="w-10 h-10 rounded-full bg-rose-500/10 text-rose-400 flex items-center justify-center mx-auto border border-rose-500/20">
                <Trash2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Delete Secret?</h3>
              <p className="text-xs text-zinc-400">
                Are you sure you want to permanently delete <strong className="text-emerald-400 font-mono">{deletingSecret.key}</strong> across all environments?
              </p>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setDeletingSecret(null)}
                className="w-1/2 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="w-1/2 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md shadow-rose-600/20"
              >
                Delete Secret
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
