'use client';

import React, { useState } from 'react';
import { 
  Bot, 
  Key, 
  Cpu, 
  Sparkles, 
  Terminal, 
  Play, 
  Check, 
  Copy, 
  Pencil, 
  Trash2, 
  Eye, 
  EyeOff, 
  Search, 
  Plus, 
  X, 
  RefreshCw,
  Info,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { useStore } from '@/src/lib/store';
import { GlobalSecret } from '@/src/lib/types';
import { toast } from 'sonner';

export const AgentHarnessTab: React.FC = () => {
  const {
    globalSecrets,
    searchQuery,
    addGlobalSecret,
    updateGlobalSecret,
    deleteGlobalSecret,
    activities
  } = useStore();

  const [revealAll, setRevealAll] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSecret, setEditingSecret] = useState<GlobalSecret | null>(null);
  
  // Connection states
  const [testingStatus, setTestingStatus] = useState<Record<string, 'idle' | 'testing' | 'success' | 'failed'>>({
    ollama: 'idle',
    openrouter: 'idle',
    openai: 'idle',
    anthropic: 'idle',
  });

  // Code Snippet Active Tab
  const [codeTab, setCodeTab] = useState<'python' | 'node' | 'curl'>('python');

  // Form State
  const [keyInput, setKeyInput] = useState('');
  const [valInput, setValInput] = useState('');
  const [categoryInput, setCategoryInput] = useState<'llm' | 'harness' | 'subscription' | 'other'>('llm');
  const [providerInput, setProviderInput] = useState('');
  const [isSensitive, setIsSensitive] = useState(true);
  const [noteInput, setNoteInput] = useState('');

  // Filtered Global Secrets
  const filteredSecrets = globalSecrets.filter((s) =>
    s.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (s.note && s.note.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const toggleRevealSecret = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyValue = (val: string, keyName: string) => {
    navigator.clipboard.writeText(val);
    toast.success(`Copied ${keyName} to clipboard!`);
  };

  const handleOpenAddModal = () => {
    setEditingSecret(null);
    setKeyInput('');
    setValInput('');
    setCategoryInput('llm');
    setProviderInput('');
    setIsSensitive(true);
    setNoteInput('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (secret: GlobalSecret) => {
    setEditingSecret(secret);
    setKeyInput(secret.key);
    setValInput(secret.value);
    setCategoryInput(secret.category);
    setProviderInput(secret.provider || '');
    setIsSensitive(secret.isSensitive);
    setNoteInput(secret.note || '');
    setIsModalOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formattedKey = keyInput.trim().toUpperCase().replace(/[^A-Z0-9_]/g, '_');

    if (!formattedKey) {
      toast.error('Secret key name is required');
      return;
    }

    if (!valInput.trim()) {
      toast.error('Secret value is required');
      return;
    }

    const secretData = {
      key: formattedKey,
      value: valInput.trim(),
      category: categoryInput,
      provider: providerInput.trim() || undefined,
      isSensitive,
      note: noteInput.trim() || undefined,
    };

    if (editingSecret) {
      updateGlobalSecret(editingSecret.id, secretData);
      toast.success(`Updated global secret ${formattedKey}`);
    } else {
      addGlobalSecret(secretData);
      toast.success(`Added global secret ${formattedKey}`);
    }

    setIsModalOpen(false);
  };

  const handleDeleteSecret = (id: string, keyName: string) => {
    if (confirm(`Are you sure you want to delete global secret ${keyName}?`)) {
      deleteGlobalSecret(id);
      toast.success(`Deleted global secret ${keyName}`);
    }
  };

  // Test provider connection simulator
  const handleTestConnection = (provider: string) => {
    setTestingStatus(prev => ({ ...prev, [provider]: 'testing' }));
    
    // Simulate API connection verification
    setTimeout(() => {
      // For Ollama (Harness), if host value contains localhost, let's treat it as success in dev
      // For APIs, check if value exists in globalSecrets for that provider
      const hasKey = globalSecrets.some(
        s => s.provider === provider && s.value.length > 5
      );

      if (provider === 'ollama') {
        setTestingStatus(prev => ({ ...prev, [provider]: 'success' }));
        toast.success('Ollama interface responding correctly on http://localhost:11434');
      } else if (hasKey) {
        setTestingStatus(prev => ({ ...prev, [provider]: 'success' }));
        toast.success(`API key handshake verified successfully for ${provider.toUpperCase()}`);
      } else {
        setTestingStatus(prev => ({ ...prev, [provider]: 'failed' }));
        toast.error(`Verification failed: Missing or invalid API key credentials for ${provider.toUpperCase()}`);
      }
    }, 1200);
  };

  const getCategoryBadge = (category: GlobalSecret['category']) => {
    switch (category) {
      case 'llm':
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">LLM Provider</span>;
      case 'harness':
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">Inference Harness</span>;
      case 'subscription':
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/10 border border-amber-500/20 text-amber-400">Subscription Service</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-zinc-500/10 border border-zinc-500/20 text-zinc-400">Other</span>;
    }
  };

  const pythonCode = `import os
import requests

# 1. Access Environment Credentials (injected by EnvVault)
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
OLLAMA_HOST = os.getenv("OLLAMA_HOST", "http://localhost:11434")

# 2. Invoke local LLM harness (Ollama)
def query_local_agent(prompt: str):
    response = requests.post(
        f"{OLLAMA_HOST}/api/generate",
        json={"model": "llama3", "prompt": prompt, "stream": False}
    )
    return response.json().get("response")

# 3. Fallback routing using OpenRouter
def query_cloud_agent(prompt: str):
    headers = {"Authorization": f"Bearer {OPENROUTER_API_KEY}"}
    payload = {
        "model": "meta-llama/llama-3-8b-instruct:free",
        "messages": [{"role": "user", "content": prompt}]
    }
    res = requests.post("https://openrouter.ai/api/v1/chat/completions", headers=headers, json=payload)
    return res.json()["choices"][0]["message"]["content"]`;

  const nodeCode = `// 1. Read Environment Variables
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OLLAMA_HOST = process.env.OLLAMA_HOST || 'http://localhost:11434';

// 2. Fetch connection to local agent harness
async function runOllama(prompt) {
  const res = await fetch(\`\${OLLAMA_HOST}/api/chat\`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'llama3',
      messages: [{ role: 'user', content: prompt }],
      stream: false
    })
  });
  const data = await res.json();
  return data.message.content;
}`;

  const curlCode = `# Fetch models available on local Ollama harness
curl $OLLAMA_HOST/api/tags

# Query OpenRouter model using authorization header
curl https://openrouter.ai/api/v1/chat/completions \\
  -H "Authorization: Bearer $OPENROUTER_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "meta-llama/llama-3-8b-instruct:free",
    "messages": [{"role": "user", "content": "Hello agent!"}]
  }'`;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-800/80">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Bot className="w-6 h-6 text-emerald-400" /> Agent & LLM Harness
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Configure project-independent variables, inference providers, and orchestrator API keys.
          </p>
        </div>

        <div>
          <button
            onClick={handleOpenAddModal}
            className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs transition-all shadow-md shadow-emerald-500/20 flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add Global Variable
          </button>
        </div>
      </div>

      {/* Provider Integration Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Ollama Card */}
        <div className="p-5 rounded-2xl bg-[oklch(0.20_0.006_240)] border border-zinc-800/80 flex flex-col justify-between space-y-4 hover:border-zinc-700 transition-colors">
          <div>
            <div className="flex items-center justify-between">
              <span className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-white flex items-center justify-center">
                <Cpu className="w-4 h-4 text-emerald-400" />
              </span>
              {testingStatus.ollama === 'testing' && (
                <span className="text-[10px] font-mono text-zinc-400 flex items-center gap-1">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-400" /> Verifying
                </span>
              )}
              {testingStatus.ollama === 'success' && (
                <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Active (2.4)
                </span>
              )}
              {testingStatus.ollama === 'failed' && (
                <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-rose-500/10 border border-rose-500/30 text-rose-400">
                  Offline
                </span>
              )}
              {testingStatus.ollama === 'idle' && (
                <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-zinc-800 text-zinc-400">
                  Not Tested
                </span>
              )}
            </div>
            <div className="mt-3">
              <h3 className="text-sm font-bold text-white">Ollama Harness</h3>
              <p className="text-[10px] text-zinc-500 mt-1 leading-relaxed font-sans">
                Local model server. Scopes model queries to localhost port `11434`.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="bg-zinc-950 px-2.5 py-1.5 rounded-xl border border-zinc-800 flex items-center justify-between">
              <span className="text-[10px] font-mono text-zinc-500 truncate">OLLAMA_HOST</span>
              <span className="text-[10px] font-mono text-zinc-300">http://localhost:11434</span>
            </div>
            <button
              onClick={() => handleTestConnection('ollama')}
              className="w-full py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 hover:text-white text-[10px] font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3 h-3 text-emerald-400" /> Test Interface
            </button>
          </div>
        </div>

        {/* OpenRouter Card */}
        <div className="p-5 rounded-2xl bg-[oklch(0.20_0.006_240)] border border-zinc-800/80 flex flex-col justify-between space-y-4 hover:border-zinc-700 transition-colors">
          <div>
            <div className="flex items-center justify-between">
              <span className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-white flex items-center justify-center">
                <Zap className="w-4 h-4 text-emerald-400" />
              </span>
              {testingStatus.openrouter === 'testing' && (
                <span className="text-[10px] font-mono text-zinc-400 flex items-center gap-1">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-400" /> Handshake
                </span>
              )}
              {testingStatus.openrouter === 'success' && (
                <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> API Valid
                </span>
              )}
              {testingStatus.openrouter === 'failed' && (
                <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-rose-500/10 border border-rose-500/30 text-rose-400">
                  Auth Failed
                </span>
              )}
              {testingStatus.openrouter === 'idle' && (
                <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-zinc-800 text-zinc-400">
                  Not Verified
                </span>
              )}
            </div>
            <div className="mt-3">
              <h3 className="text-sm font-bold text-white">OpenRouter SDK</h3>
              <p className="text-[10px] text-zinc-500 mt-1 leading-relaxed font-sans">
                Aggregator endpoints. Feeds queries to 100+ open-source LLMs.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="bg-zinc-950 px-2.5 py-1.5 rounded-xl border border-zinc-800 flex items-center justify-between">
              <span className="text-[10px] font-mono text-zinc-500 truncate">OPENROUTER_KEY</span>
              <span className="text-[10px] font-mono text-emerald-400">sk-or-v1-...7cc</span>
            </div>
            <button
              onClick={() => handleTestConnection('openrouter')}
              className="w-full py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 hover:text-white text-[10px] font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3 h-3 text-emerald-400" /> Ping Endpoints
            </button>
          </div>
        </div>

        {/* OpenAI Card */}
        <div className="p-5 rounded-2xl bg-[oklch(0.20_0.006_240)] border border-zinc-800/80 flex flex-col justify-between space-y-4 hover:border-zinc-700 transition-colors">
          <div>
            <div className="flex items-center justify-between">
              <span className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-white flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-indigo-400" />
              </span>
              {testingStatus.openai === 'testing' && (
                <span className="text-[10px] font-mono text-zinc-400 flex items-center gap-1">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-400" /> Verifying
                </span>
              )}
              {testingStatus.openai === 'success' && (
                <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Valid
                </span>
              )}
              {testingStatus.openai === 'failed' && (
                <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-rose-500/10 border border-rose-500/30 text-rose-400">
                  Failed
                </span>
              )}
              {testingStatus.openai === 'idle' && (
                <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-zinc-800 text-zinc-400">
                  Not Tested
                </span>
              )}
            </div>
            <div className="mt-3">
              <h3 className="text-sm font-bold text-white">OpenAI Client</h3>
              <p className="text-[10px] text-zinc-500 mt-1 leading-relaxed font-sans">
                Direct GPT models. Houses global standard keys for GPT-4o systems.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="bg-zinc-950 px-2.5 py-1.5 rounded-xl border border-zinc-800 flex items-center justify-between">
              <span className="text-[10px] font-mono text-zinc-500 truncate">OPENAI_KEY</span>
              <span className="text-[10px] font-mono text-indigo-400">sk-proj-4M...8Y</span>
            </div>
            <button
              onClick={() => handleTestConnection('openai')}
              className="w-full py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 hover:text-white text-[10px] font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3 h-3 text-emerald-400" /> Handshake test
            </button>
          </div>
        </div>

        {/* Anthropic Card */}
        <div className="p-5 rounded-2xl bg-[oklch(0.20_0.006_240)] border border-zinc-800/80 flex flex-col justify-between space-y-4 hover:border-zinc-700 transition-colors">
          <div>
            <div className="flex items-center justify-between">
              <span className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-white flex items-center justify-center">
                <Bot className="w-4 h-4 text-orange-400" />
              </span>
              {testingStatus.anthropic === 'testing' && (
                <span className="text-[10px] font-mono text-zinc-400 flex items-center gap-1">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-orange-400" /> Verifying
                </span>
              )}
              {testingStatus.anthropic === 'success' && (
                <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Valid
                </span>
              )}
              {testingStatus.anthropic === 'failed' && (
                <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-rose-500/10 border border-rose-500/30 text-rose-400">
                  Missing Key
                </span>
              )}
              {testingStatus.anthropic === 'idle' && (
                <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-zinc-800 text-zinc-400">
                  No Key Set
                </span>
              )}
            </div>
            <div className="mt-3">
              <h3 className="text-sm font-bold text-white">Anthropic (Claude)</h3>
              <p className="text-[10px] text-zinc-500 mt-1 leading-relaxed font-sans">
                Claude 3.5 Sonnet direct API client. Ideal for code harness jobs.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="bg-zinc-950 px-2.5 py-1.5 rounded-xl border border-zinc-800 flex items-center justify-between">
              <span className="text-[10px] font-mono text-zinc-500 truncate">ANTHROPIC_KEY</span>
              <span className="text-[10px] font-mono text-zinc-600">unset</span>
            </div>
            <button
              onClick={() => handleTestConnection('anthropic')}
              className="w-full py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 hover:text-white text-[10px] font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3 h-3 text-emerald-400" /> Run Handshake
            </button>
          </div>
        </div>
      </div>

      {/* Global Credentials Table */}
      <div className="p-6 rounded-2xl bg-[oklch(0.20_0.006_240)] border border-zinc-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white font-sans">Global Variables & Credentials</h3>
            <p className="text-[11px] text-zinc-400 font-sans mt-0.5">
              Variables scoped to your profile, injected automatically across environment agents.
            </p>
          </div>

          {/* Reveal All Toggle */}
          <button
            onClick={() => setRevealAll(!revealAll)}
            className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {revealAll ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {revealAll ? 'Mask All' : 'Reveal All'}
          </button>
        </div>

        {/* Variables Table */}
        <div className="overflow-x-auto border border-zinc-800/80 rounded-xl bg-zinc-950">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-500 text-[10px] font-mono uppercase bg-zinc-950/80">
                <th className="px-4 py-3">Variable Key</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Secret Value</th>
                <th className="px-4 py-3">Description Note</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900 font-mono text-xs">
              {filteredSecrets.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-zinc-500 text-xs font-sans">
                    No global secrets found. Click "Add Global Variable" to create one.
                  </td>
                </tr>
              ) : (
                filteredSecrets.map((secret) => {
                  const isRevealed = revealAll || revealedIds[secret.id];
                  return (
                    <tr key={secret.id} className="hover:bg-zinc-900/30 transition-colors">
                      <td className="px-4 py-3 text-white font-bold text-xs select-all">
                        {secret.key}
                      </td>
                      <td className="px-4 py-3 font-sans">
                        {getCategoryBadge(secret.category)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2 max-w-xs">
                          <span className="font-mono truncate select-all">
                            {secret.isSensitive && !isRevealed ? '••••••••••••••••' : secret.value}
                          </span>
                          {secret.isSensitive && (
                            <button
                              onClick={() => toggleRevealSecret(secret.id)}
                              className="text-zinc-500 hover:text-zinc-300 cursor-pointer"
                              title="Toggle Visibility"
                            >
                              {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            </button>
                          )}
                          <button
                            onClick={() => handleCopyValue(secret.value, secret.key)}
                            className="text-zinc-500 hover:text-zinc-300 cursor-pointer"
                            title="Copy Value"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-zinc-400 font-sans max-w-xs truncate" title={secret.note}>
                        {secret.note || '—'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleOpenEditModal(secret)}
                            className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-emerald-400 transition-colors cursor-pointer"
                            title="Edit"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteSecret(secret.id, secret.key)}
                            className="p-1.5 rounded-lg bg-zinc-900 hover:bg-rose-500/10 border border-zinc-800 text-zinc-400 hover:text-rose-400 transition-colors cursor-pointer"
                            title="Delete"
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
      </div>

      {/* Integration Code Snippets & Audit trail */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Code Integrations (2 cols) */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-[oklch(0.20_0.006_240)] border border-zinc-800 space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Terminal className="w-4 h-4 text-emerald-400" /> Developer Integration Center
            </h3>
            
            {/* Snippet Tabs */}
            <div className="flex items-center gap-1 p-0.5 rounded-lg bg-zinc-950 border border-zinc-800 text-[10px] font-semibold">
              {(['python', 'node', 'curl'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setCodeTab(tab)}
                  className={`px-2.5 py-1 rounded capitalize cursor-pointer ${
                    codeTab === tab
                      ? 'bg-zinc-800 text-white font-bold'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {tab === 'node' ? 'NodeJS' : tab}
                </button>
              ))}
            </div>
          </div>

          <div className="relative bg-zinc-950 border border-zinc-800 rounded-xl p-4 overflow-hidden group">
            <button
              onClick={() => {
                const text = codeTab === 'python' ? pythonCode : codeTab === 'node' ? nodeCode : curlCode;
                navigator.clipboard.writeText(text);
                toast.success('Copied integration snippet!');
              }}
              className="absolute right-3 top-3 p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              title="Copy snippet"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
            <pre className="text-[11px] font-mono text-zinc-300 overflow-x-auto leading-relaxed select-all">
              <code>{codeTab === 'python' ? pythonCode : codeTab === 'node' ? nodeCode : curlCode}</code>
            </pre>
          </div>
        </div>

        {/* Audit Logs Sidebar (1 col) */}
        <div className="p-6 rounded-2xl bg-[oklch(0.20_0.006_240)] border border-zinc-800 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-zinc-800 pb-3">
            <ShieldCheck className="w-4 h-4 text-emerald-400" /> Vault Security Audit
          </h3>

          <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
            {(!activities['global'] || activities['global'].length === 0) ? (
              <div className="py-8 text-center text-[10px] text-zinc-500">
                No recent global modifications.
              </div>
            ) : (
              activities['global'].map((log) => (
                <div key={log.id} className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-[10px] font-mono space-y-1 hover:border-emerald-500/10 transition-colors">
                  <div className="flex justify-between text-zinc-500">
                    <span className="font-semibold text-zinc-300">{log.actorName}</span>
                    <span>{new Date(log.timestamp).toLocaleDateString()}</span>
                  </div>
                  <div className="text-zinc-300">
                    <span className="text-emerald-400 font-bold uppercase">{log.action}</span>{' '}
                    <span className="text-white bg-zinc-900 px-1 border border-zinc-800 rounded select-all">{log.target}</span>
                  </div>
                  {log.details && <p className="text-[9px] text-zinc-500 mt-1 leading-normal font-sans">{log.details}</p>}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[oklch(0.20_0.006_240)] border border-zinc-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Bot className="w-5 h-5 text-emerald-400" /> 
                {editingSecret ? 'Edit Global Variable' : 'Add Global Variable'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Variable Key (API Name)
                </label>
                <input
                  type="text"
                  required
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, '_'))}
                  placeholder="e.g. OPENROUTER_API_KEY"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-mono text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60"
                />
                <p className="text-[10px] text-zinc-500 mt-1 font-sans">
                  Capital letters, numbers, and underscores only.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Category
                  </label>
                  <select
                    value={categoryInput}
                    onChange={(e) => setCategoryInput(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-emerald-500/60"
                  >
                    <option value="llm">LLM Key</option>
                    <option value="harness">Inference Harness</option>
                    <option value="subscription">Subscription</option>
                    <option value="other">Other Global</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Associated Provider
                  </label>
                  <input
                    type="text"
                    value={providerInput}
                    onChange={(e) => setProviderInput(e.target.value.toLowerCase())}
                    placeholder="e.g. openai, ollama"
                    className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500/60 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Credential / Secret Value
                </label>
                <textarea
                  required
                  rows={2}
                  value={valInput}
                  onChange={(e) => setValInput(e.target.value)}
                  placeholder="Paste variable value here..."
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-mono text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60 resize-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="modal-sensitive"
                  checked={isSensitive}
                  onChange={(e) => setIsSensitive(e.target.checked)}
                  className="rounded border-zinc-800 bg-zinc-950 text-emerald-500 focus:ring-emerald-500/20"
                />
                <label htmlFor="modal-sensitive" className="text-xs font-medium text-zinc-300 cursor-pointer">
                  Encrypt on UI (Mask value by default)
                </label>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Usage note
                </label>
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="e.g. Production fallback key for multi-agent jobs"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60 font-sans"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold cursor-pointer"
                >
                  {editingSecret ? 'Save Changes' : 'Add Variable'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
