'use client';

import React, { useState } from 'react';
import { Environment, Secret } from '@/src/lib/types';
import { useStore } from '@/src/lib/store';
import { ArrowRight, Eye, EyeOff, GitCompare, Plus, Minus, Equal, CheckCircle } from 'lucide-react';

export const DiffTab: React.FC = () => {
  const { activeProjectId, secrets } = useStore();
  const [baseEnv, setBaseEnv] = useState<Environment>('development');
  const [targetEnv, setTargetEnv] = useState<Environment>('production');
  const [revealValues, setRevealValues] = useState(false);

  const projectSecrets = secrets[activeProjectId] || [];

  const environments: Environment[] = ['development', 'staging', 'production'];

  // Calculate comparisons
  const comparisons = projectSecrets.map((secret) => {
    const baseVal = secret.values[baseEnv];
    const targetVal = secret.values[targetEnv];

    let status: 'identical' | 'changed' | 'added' | 'removed' = 'identical';

    const hasBase = baseVal !== undefined && baseVal !== '';
    const hasTarget = targetVal !== undefined && targetVal !== '';

    if (!hasBase && hasTarget) {
      status = 'added';
    } else if (hasBase && !hasTarget) {
      status = 'removed';
    } else if (hasBase && hasTarget && baseVal !== targetVal) {
      status = 'changed';
    } else {
      status = 'identical';
    }

    return {
      secret,
      baseVal,
      targetVal,
      status,
    };
  });

  const countChanged = comparisons.filter((c) => c.status === 'changed').length;
  const countAdded = comparisons.filter((c) => c.status === 'added').length;
  const countRemoved = comparisons.filter((c) => c.status === 'removed').length;
  const countIdentical = comparisons.filter((c) => c.status === 'identical').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-6 border-b border-zinc-800/80">
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
          <GitCompare className="w-6 h-6 text-emerald-400" /> Environment Diff & Comparison
        </h1>
        <p className="text-xs text-zinc-400 mt-1">
          Compare variable keys and values between environments to prevent missing secrets in production.
        </p>
      </div>

      {/* Selectors Row */}
      <div className="p-4 rounded-2xl bg-[oklch(0.20_0.006_240)] border border-zinc-800 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Base Env */}
          <div className="flex-1 md:w-48">
            <label className="block text-[11px] font-mono text-zinc-400 mb-1">Base Environment</label>
            <select
              value={baseEnv}
              onChange={(e) => setBaseEnv(e.target.value as Environment)}
              className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-mono text-white capitalize focus:outline-none focus:border-emerald-500/60"
            >
              {environments.map((e) => (
                <option key={e} value={e}>
                  {e}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-5 text-zinc-500">
            <ArrowRight className="w-5 h-5 text-emerald-400" />
          </div>

          {/* Target Env */}
          <div className="flex-1 md:w-48">
            <label className="block text-[11px] font-mono text-zinc-400 mb-1">Target Environment</label>
            <select
              value={targetEnv}
              onChange={(e) => setTargetEnv(e.target.value as Environment)}
              className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-mono text-white capitalize focus:outline-none focus:border-emerald-500/60"
            >
              {environments.map((e) => (
                <option key={e} value={e}>
                  {e}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          onClick={() => setRevealValues(!revealValues)}
          className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-xs font-medium flex items-center gap-2 transition-colors"
        >
          {revealValues ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          {revealValues ? 'Hide Values' : 'Reveal Values'}
        </button>
      </div>

      {/* Badges Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between">
          <span className="text-xs font-mono text-amber-400 font-semibold">Changed</span>
          <span className="text-lg font-bold font-mono text-amber-400">{countChanged}</span>
        </div>

        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between">
          <span className="text-xs font-mono text-emerald-400 font-semibold">Added in Target</span>
          <span className="text-lg font-bold font-mono text-emerald-400">{countAdded}</span>
        </div>

        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-between">
          <span className="text-xs font-mono text-rose-400 font-semibold">Missing in Target</span>
          <span className="text-lg font-bold font-mono text-rose-400">{countRemoved}</span>
        </div>

        <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between">
          <span className="text-xs font-mono text-zinc-400 font-semibold">Identical</span>
          <span className="text-lg font-bold font-mono text-zinc-300">{countIdentical}</span>
        </div>
      </div>

      {/* Comparisons Table */}
      <div className="rounded-2xl bg-[oklch(0.20_0.006_240)] border border-zinc-800 overflow-hidden">
        <table className="w-full text-left border-collapse font-mono text-xs">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-950/40 text-[11px] text-zinc-400 uppercase tracking-wider">
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Secret Key</th>
              <th className="py-3 px-4">Base ({baseEnv})</th>
              <th className="py-3 px-4">Target ({targetEnv})</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60">
            {comparisons.map(({ secret, baseVal, targetVal, status }) => {
              const renderValue = (val?: string) => {
                if (val === undefined || val === '') {
                  return <span className="text-zinc-600 italic font-sans text-[11px]">Unset</span>;
                }
                if (!revealValues) {
                  return <span className="text-zinc-500">••••••••••••••••</span>;
                }
                return <span className="text-zinc-200">{val}</span>;
              };

              return (
                <tr key={secret.id} className="hover:bg-zinc-900/40 transition-colors">
                  <td className="py-3 px-4">
                    {status === 'changed' && (
                      <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30">
                        Changed
                      </span>
                    )}
                    {status === 'added' && (
                      <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                        <Plus className="w-3 h-3" /> Added
                      </span>
                    )}
                    {status === 'removed' && (
                      <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/30">
                        <Minus className="w-3 h-3" /> Missing
                      </span>
                    )}
                    {status === 'identical' && (
                      <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 border border-zinc-700">
                        <Equal className="w-3 h-3" /> Identical
                      </span>
                    )}
                  </td>

                  <td className="py-3 px-4 font-semibold text-emerald-400">
                    {secret.key}
                  </td>

                  <td className={`py-3 px-4 max-w-xs truncate ${status === 'removed' ? 'line-through text-rose-400/80' : ''}`}>
                    {renderValue(baseVal)}
                  </td>

                  <td className={`py-3 px-4 max-w-xs truncate ${status === 'added' ? 'text-emerald-400 font-semibold' : status === 'changed' ? 'text-amber-400 font-semibold' : ''}`}>
                    {renderValue(targetVal)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
