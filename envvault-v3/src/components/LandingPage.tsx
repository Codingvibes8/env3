'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ShieldCheck, 
  Lock, 
  RefreshCw, 
  EyeOff, 
  Terminal, 
  Zap, 
  Users, 
  FileText, 
  ArrowRight, 
  Check, 
  Copy, 
  Key, 
  Shield, 
  Layers,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { useStore } from '@/src/lib/store';
import { toast } from 'sonner';

export const LandingPage: React.FC = () => {
  const { setViewState, setAuthMode, login } = useStore();
  const [activeTab, setActiveTab] = useState<'node' | 'python' | 'curl'>('node');
  const [copiedCli, setCopiedCli] = useState(false);

  const handleCopyCli = () => {
    navigator.clipboard.writeText('npx envvault pull --env production');
    setCopiedCli(true);
    toast.success('CLI command copied to clipboard!');
    setTimeout(() => setCopiedCli(false), 2000);
  };

  const handleStartFree = () => {
    setAuthMode('signup');
    setViewState('auth');
  };

  const handleLiveDemo = () => {
    login('you@envvault.dev');
    toast.success('Logged in with Demo Account');
  };

  return (
    <div className="relative min-h-screen bg-[oklch(0.16_0.005_240)] text-zinc-100 bg-grid-pattern flex flex-col justify-between overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-emerald-500/10 blur-[120px] pointer-events-none rounded-full" />
      <div className="absolute top-1/3 right-0 w-[500px] h-[500px] bg-emerald-600/5 blur-[140px] pointer-events-none rounded-full" />

      {/* Header / Nav */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-[oklch(0.16_0.005_240)]/80 border-b border-zinc-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 emerald-glow-sm">
              <Lock className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-tight text-white flex items-center gap-1.5">
              EnvVault <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-mono">v2</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => { setAuthMode('login'); setViewState('auth'); }}
              className="text-sm font-medium text-zinc-400 hover:text-zinc-100 transition-colors px-3 py-1.5"
            >
              Sign In
            </button>
            <button
              onClick={handleLiveDemo}
              className="text-sm font-medium px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 transition-all flex items-center gap-2"
            >
              Live Demo
            </button>
            <button
              onClick={handleStartFree}
              className="text-sm font-semibold px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 transition-all shadow-lg shadow-emerald-500/20 flex items-center gap-1.5"
            >
              Start Free <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="pt-16 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono mb-6"
          >
            <ShieldCheck className="w-4 h-4" />
            Secured by Supabase RLS & End-to-End Encryption
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight max-w-4xl mx-auto leading-[1.1]"
          >
            Stop leaking <code className="font-mono text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800/40">.env</code> files through Slack.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-6 text-lg sm:text-xl text-zinc-400 max-w-2xl mx-auto leading-relaxed"
          >
            EnvVault is the developer-first secrets manager. Centralize, encrypt, and instantly sync your team&apos;s environment variables across local dev, CI/CD, and production.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button
              onClick={handleStartFree}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-base transition-all emerald-glow flex items-center justify-center gap-2"
            >
              Start Free <ArrowRight className="w-5 h-5" />
            </button>
            <button
              onClick={handleLiveDemo}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 font-semibold border border-zinc-700 transition-all flex items-center justify-center gap-2"
            >
              <Sparkles className="w-5 h-5 text-emerald-400" /> Launch Interactive Demo
            </button>
          </motion.div>

          {/* Animated Mock Window Preview */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-14 max-w-4xl mx-auto rounded-2xl bg-[oklch(0.20_0.006_240)] border border-zinc-800 shadow-2xl overflow-hidden text-left emerald-glow-sm"
          >
            {/* Window Topbar Chrome */}
            <div className="h-10 bg-zinc-950/80 px-4 flex items-center justify-between border-b border-zinc-800">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
                <span className="ml-3 text-xs font-mono text-zinc-400">Core API Gateway / .env.production</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                <Lock className="w-3 h-3" /> RLS Enforced
              </div>
            </div>

            {/* Secret Cards Mock */}
            <div className="p-4 sm:p-6 space-y-3 font-mono text-sm">
              <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-950/60 border border-zinc-800/80 hover:border-emerald-500/40 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="text-emerald-400 font-semibold">DATABASE_URL</span>
                  <span className="text-xs px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20">Sensitive</span>
                </div>
                <div className="flex items-center gap-3 text-zinc-500 text-xs">
                  <span>postgresql://db_master:••••••••••••@prod-db...</span>
                  <button className="p-1 rounded bg-zinc-800 text-zinc-400 hover:text-zinc-200">
                    <EyeOff className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-950/60 border border-zinc-800/80 hover:border-emerald-500/40 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="text-emerald-400 font-semibold">STRIPE_SECRET_KEY</span>
                  <span className="text-xs px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20">Sensitive</span>
                </div>
                <div className="flex items-center gap-3 text-zinc-500 text-xs">
                  <span>sk_live_51MzProd_••••••••••••••••</span>
                  <button className="p-1 rounded bg-zinc-800 text-zinc-400 hover:text-zinc-200">
                    <EyeOff className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-950/60 border border-zinc-800/80 hover:border-emerald-500/40 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="text-zinc-200 font-semibold">LOG_LEVEL</span>
                  <span className="text-xs px-2 py-0.5 rounded bg-zinc-800 text-zinc-400">Standard</span>
                </div>
                <div className="flex items-center gap-3 text-zinc-400 text-xs">
                  <span className="text-amber-400 font-bold">&quot;warn&quot;</span>
                  <button className="p-1 rounded bg-zinc-800 text-zinc-400 hover:text-zinc-200">
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* STATS STRIP */}
        <section className="border-y border-zinc-800/80 bg-zinc-950/60 py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-gradient-emerald">1.2M+</div>
              <div className="mt-1 text-sm text-zinc-400 font-medium">Secrets Managed</div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-gradient-emerald">4,800+</div>
              <div className="mt-1 text-sm text-zinc-400 font-medium">Active Teams</div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-gradient-emerald">240ms</div>
              <div className="mt-1 text-sm text-zinc-400 font-medium font-mono">Global Sync Speed</div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-gradient-emerald">9.4M</div>
              <div className="mt-1 text-sm text-zinc-400 font-medium">Audit Events / Day</div>
            </div>
          </div>
        </section>

        {/* FEATURES GRID */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-mono text-emerald-400 uppercase tracking-widest mb-3">Enterprise Grade Features</h2>
            <p className="text-3xl sm:text-4xl font-bold tracking-tight text-white">Everything you need to stop secret sprawl.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Lock,
                title: "Encrypted Storage",
                desc: "AES-256 GCM encryption at rest and in transit. Your keys are never exposed in plaintext."
              },
              {
                icon: Users,
                title: "Team Permissions",
                desc: "Role-based access control (RBAC) with granular Owner, Admin, and Member privilege levels."
              },
              {
                icon: Layers,
                title: "Environment Scopes",
                desc: "Manage Development, Staging, and Production environments effortlessly from a unified dashboard."
              },
              {
                icon: EyeOff,
                title: "Secrets Masking",
                desc: "Sensitive values are obfuscated by default on desktop and mobile viewports for shoulder-surf safety."
              },
              {
                icon: RefreshCw,
                title: "Instant Pull & Diff",
                desc: "CLI sync command injects variables directly into your shell process or generates .env files instantly."
              },
              {
                icon: FileText,
                title: "Immutability & Audit Log",
                desc: "Complete append-only audit trail capturing every creation, edit, rotation, and member permission change."
              }
            ].map((f, i) => (
              <div
                key={i}
                className="p-6 rounded-2xl bg-[oklch(0.20_0.006_240)] border border-zinc-800 hover:border-emerald-500/40 transition-all duration-300 group"
              >
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <f.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* SECURITY RLS SECTION */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="rounded-3xl bg-[oklch(0.20_0.006_240)] border border-zinc-800 p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-mono mb-4 border border-emerald-500/30">
                <Shield className="w-3.5 h-3.5" /> Database Security
              </div>
              <h2 className="text-3xl font-bold text-white tracking-tight mb-4">
                Powered by PostgreSQL Row-Level Security
              </h2>
              <p className="text-zinc-400 leading-relaxed mb-6">
                Data security isn&apos;t just handled in application logic — it is enforced directly inside PostgreSQL. Even if an attacker gains direct DB access, Supabase RLS policies guarantee users can only read secrets from projects they explicitly belong to.
              </p>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-zinc-300">
                  <Check className="w-4 h-4 text-emerald-400" /> Declarative SQL policy rules
                </div>
                <div className="flex items-center gap-2 text-sm text-zinc-300">
                  <Check className="w-4 h-4 text-emerald-400" /> Separate read & write privilege gates
                </div>
                <div className="flex items-center gap-2 text-sm text-zinc-300">
                  <Check className="w-4 h-4 text-emerald-400" /> Zero trust access model
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-5 font-mono text-xs text-zinc-300 overflow-x-auto">
              <div className="flex items-center justify-between text-zinc-500 pb-3 border-b border-zinc-800 mb-3">
                <span>supabase/schema.sql</span>
                <span className="text-emerald-400">PostgreSQL 16</span>
              </div>
              <pre className="space-y-1 leading-relaxed">
                <span className="text-zinc-500">-- Enable RLS on secrets table</span>{'\n'}
                <span className="text-purple-400">ALTER TABLE</span> public.secrets <span className="text-purple-400">ENABLE ROW LEVEL SECURITY</span>;{'\n\n'}
                <span className="text-zinc-500">-- Secrets Read Policy</span>{'\n'}
                <span className="text-purple-400">CREATE POLICY</span> secrets_read <span className="text-purple-400">ON</span> public.secrets{'\n'}
                {'  '}<span className="text-purple-400">FOR SELECT USING</span> ({'\n'}
                {'    '}<span className="text-purple-400">EXISTS</span> ({'\n'}
                {'      '}<span className="text-purple-400">SELECT</span> 1 <span className="text-purple-400">FROM</span> public.project_members{'\n'}
                {'      '}<span className="text-purple-400">WHERE</span> project_members.project_id = secrets.project_id{'\n'}
                {'      '}<span className="text-purple-400">AND</span> project_members.user_id = auth.<span className="text-amber-400">uid()</span>{'\n'}
                {'    '}){'\n'}
                {'  '});
              </pre>
            </div>
          </div>
        </section>

        {/* CLI & CODE SDK SECTION */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-xs font-mono text-emerald-400 uppercase tracking-widest mb-3">Developer Workflow</h2>
            <p className="text-3xl font-bold tracking-tight text-white">Integrate into your terminal & apps in 30 seconds</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Terminal Card */}
            <div className="rounded-2xl bg-zinc-950 border border-zinc-800 p-6 flex flex-col justify-between font-mono text-sm">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 text-zinc-400">
                    <Terminal className="w-4 h-4 text-emerald-400" /> CLI Terminal
                  </div>
                  <button
                    onClick={handleCopyCli}
                    className="p-1.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 flex items-center gap-1 text-xs"
                  >
                    {copiedCli ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedCli ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                <div className="p-3 bg-zinc-900 rounded-lg text-emerald-400 border border-zinc-800 mb-4">
                  $ npx envvault pull --env production
                </div>
                <div className="text-xs text-zinc-400 space-y-1.5 leading-relaxed">
                  <p className="text-emerald-400 font-semibold">✔ Authenticated as you@envvault.dev</p>
                  <p className="text-emerald-400 font-semibold">✔ Fetched Core API Gateway [production]</p>
                  <p className="text-zinc-300">✔ Decrypted 7 variables in 142ms</p>
                  <p className="text-zinc-500">→ Written to .env.production file</p>
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-zinc-800 text-xs text-zinc-500 flex items-center justify-between">
                <span>Supports macOS, Linux, Windows</span>
                <span className="text-emerald-400">v2.4.0-latest</span>
              </div>
            </div>

            {/* SDK Tabbed Code Snippet */}
            <div className="rounded-2xl bg-[oklch(0.20_0.006_240)] border border-zinc-800 p-6">
              <div className="flex items-center justify-between mb-4 border-b border-zinc-800 pb-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveTab('node')}
                    className={`px-3 py-1 text-xs rounded-md font-mono transition-colors ${
                      activeTab === 'node'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    Node.js
                  </button>
                  <button
                    onClick={() => setActiveTab('python')}
                    className={`px-3 py-1 text-xs rounded-md font-mono transition-colors ${
                      activeTab === 'python'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    Python
                  </button>
                  <button
                    onClick={() => setActiveTab('curl')}
                    className={`px-3 py-1 text-xs rounded-md font-mono transition-colors ${
                      activeTab === 'curl'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    cURL SDK
                  </button>
                </div>
              </div>

              <div className="bg-zinc-950 rounded-xl p-4 font-mono text-xs text-zinc-300 overflow-x-auto min-h-[160px]">
                {activeTab === 'node' && (
                  <pre className="leading-relaxed">
                    <span className="text-purple-400">import</span> {'{'} EnvVault {'}'} <span className="text-purple-400">from</span> <span className="text-emerald-300">&apos;@envvault/sdk&apos;</span>;{'\n\n'}
                    <span className="text-purple-400">const</span> vault = <span className="text-purple-400">new</span> EnvVault({'{'} token: process.env.<span className="text-amber-400">ENVVAULT_TOKEN</span> {'}'});{'\n'}
                    <span className="text-purple-400">const</span> secrets = <span className="text-purple-400">await</span> vault.getSecrets(<span className="text-emerald-300">&apos;production&apos;</span>);{'\n\n'}
                    console.log(secrets.<span className="text-amber-400">DATABASE_URL</span>);
                  </pre>
                )}
                {activeTab === 'python' && (
                  <pre className="leading-relaxed">
                    <span className="text-purple-400">from</span> envvault <span className="text-purple-400">import</span> EnvClient{'\n\n'}
                    client = EnvClient(api_token=<span className="text-emerald-300">&quot;ev_live_...&quot;</span>){'\n'}
                    env_vars = client.load_env(environment=<span className="text-emerald-300">&quot;production&quot;</span>){'\n\n'}
                    db_url = env_vars.get(<span className="text-emerald-300">&quot;DATABASE_URL&quot;</span>)
                  </pre>
                )}
                {activeTab === 'curl' && (
                  <pre className="leading-relaxed">
                    curl -X GET <span className="text-emerald-300">&quot;https://api.envvault.dev/v2/secrets?env=production&quot;</span> \{'\n'}
                    {'  '}-H <span className="text-emerald-300">&quot;Authorization: Bearer ev_live_9f83a...&quot;</span> \{'\n'}
                    {'  '}-H <span className="text-emerald-300">&quot;Accept: application/json&quot;</span>
                  </pre>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* CTA BANNER */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="rounded-3xl bg-gradient-to-r from-emerald-950/40 via-[oklch(0.20_0.006_240)] to-emerald-950/40 border border-emerald-500/30 p-10 sm:p-16 text-center relative overflow-hidden emerald-glow-sm">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto mb-6">
              <Key className="w-7 h-7" />
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight max-w-2xl mx-auto">
              Ready to lock down your team&apos;s secrets?
            </h2>
            <p className="mt-4 text-zinc-400 max-w-xl mx-auto">
              Set up your first workspace in under 2 minutes. Free forever for small teams up to 5 developers.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
              <button
                onClick={handleStartFree}
                className="px-8 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold transition-all emerald-glow flex items-center justify-center gap-2"
              >
                Get Started Free <ChevronRight className="w-5 h-5" />
              </button>
              <button
                onClick={handleLiveDemo}
                className="px-8 py-3.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 font-semibold border border-zinc-700 transition-all"
              >
                Explore Sandbox Demo
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* STICKY / PUSHED FOOTER */}
      <footer className="border-t border-zinc-800/80 bg-zinc-950 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          <div>
            <div className="flex items-center gap-2 text-white font-bold mb-4">
              <Lock className="w-4 h-4 text-emerald-400" /> EnvVault
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Enterprise environment variable management for modern software development teams.
            </p>
          </div>
          <div>
            <div className="text-xs font-mono text-zinc-300 uppercase font-semibold mb-3">Product</div>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li className="hover:text-emerald-400 cursor-pointer">Secrets Manager</li>
              <li className="hover:text-emerald-400 cursor-pointer">CLI Tool</li>
              <li className="hover:text-emerald-400 cursor-pointer">Environment Sync</li>
              <li className="hover:text-emerald-400 cursor-pointer">Audit Log</li>
            </ul>
          </div>
          <div>
            <div className="text-xs font-mono text-zinc-300 uppercase font-semibold mb-3">Security</div>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li className="hover:text-emerald-400 cursor-pointer">Supabase RLS</li>
              <li className="hover:text-emerald-400 cursor-pointer">Encryption Spec</li>
              <li className="hover:text-emerald-400 cursor-pointer">SOC2 Compliance</li>
              <li className="hover:text-emerald-400 cursor-pointer">Security Audit</li>
            </ul>
          </div>
          <div>
            <div className="text-xs font-mono text-zinc-300 uppercase font-semibold mb-3">Company</div>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li className="hover:text-emerald-400 cursor-pointer">About Us</li>
              <li className="hover:text-emerald-400 cursor-pointer">Changelog</li>
              <li className="hover:text-emerald-400 cursor-pointer">Privacy Policy</li>
              <li className="hover:text-emerald-400 cursor-pointer">Terms of Service</li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto border-t border-zinc-900 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-500">
          <span>&copy; {new Date().getFullYear()} EnvVault Inc. All rights reserved.</span>
          <div className="flex items-center gap-4 mt-4 sm:mt-0 font-mono">
            <span>Status: <span className="text-emerald-400">● Operational</span></span>
          </div>
        </div>
      </footer>
    </div>
  );
};
