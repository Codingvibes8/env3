'use client';

import React, { useState } from 'react';
import { 
  Activity, 
  Plus, 
  Pencil, 
  Trash2, 
  UserPlus, 
  UserMinus, 
  Cog, 
  Filter, 
  Clock 
} from 'lucide-react';
import { useStore } from '@/src/lib/store';
import { ActivityEntry } from '@/src/lib/types';

export const ActivityTab: React.FC = () => {
  const { activeProjectId, activities } = useStore();
  const [filterType, setFilterType] = useState<'all' | 'secrets' | 'team' | 'project'>('all');

  const projectActivities = activities[activeProjectId] || [];

  const filteredActivities = projectActivities.filter((act) => {
    if (filterType === 'secrets') return ['created', 'updated', 'deleted'].includes(act.action);
    if (filterType === 'team') return ['invited', 'removed', 'role-changed'].includes(act.action);
    if (filterType === 'project') return act.details?.includes('project') || act.details?.includes('workspace');
    return true;
  });

  const getActionIcon = (action: ActivityEntry['action']) => {
    switch (action) {
      case 'created':
        return (
          <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
            <Plus className="w-4 h-4" />
          </div>
        );
      case 'updated':
        return (
          <div className="w-8 h-8 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center">
            <Pencil className="w-4 h-4" />
          </div>
        );
      case 'deleted':
        return (
          <div className="w-8 h-8 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center">
            <Trash2 className="w-4 h-4" />
          </div>
        );
      case 'invited':
        return (
          <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
            <UserPlus className="w-4 h-4" />
          </div>
        );
      case 'removed':
        return (
          <div className="w-8 h-8 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center">
            <UserMinus className="w-4 h-4" />
          </div>
        );
      case 'role-changed':
        return (
          <div className="w-8 h-8 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center">
            <Cog className="w-4 h-4" />
          </div>
        );
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-800/80">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Activity className="w-6 h-6 text-emerald-400" /> Append-Only Audit Trail
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Immutable timeline recording every secret change, permission edit, and access event.
          </p>
        </div>

        {/* Event Filter Dropdown */}
        <div className="flex items-center gap-2 bg-zinc-950 px-3 py-1.5 rounded-xl border border-zinc-800 self-start sm:self-auto">
          <Filter className="w-3.5 h-3.5 text-zinc-400" />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as any)}
            className="bg-transparent text-xs text-zinc-200 focus:outline-none font-mono"
          >
            <option value="all">All Audit Events</option>
            <option value="secrets">Secret Changes</option>
            <option value="team">Team Changes</option>
            <option value="project">Project Settings</option>
          </select>
        </div>
      </div>

      {/* Timeline Container */}
      <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-3 sm:before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-zinc-800">
        {filteredActivities.length === 0 ? (
          <div className="p-8 text-center text-xs text-zinc-500 font-sans">
            No audit log entries matching selected filter.
          </div>
        ) : (
          filteredActivities.map((act) => (
            <div key={act.id} className="relative flex items-start gap-4 group">
              {/* Vertical line icon node */}
              <div className="absolute -left-6 sm:-left-8 top-0 z-10 bg-[oklch(0.16_0.005_240)] rounded-full">
                {getActionIcon(act.action)}
              </div>

              {/* Log Entry Card */}
              <div className="flex-1 p-4 rounded-xl bg-[oklch(0.20_0.006_240)] border border-zinc-800/80 hover:border-emerald-500/30 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-zinc-800 text-emerald-400 font-bold text-[10px] flex items-center justify-center">
                      {act.actorName.charAt(0)}
                    </div>
                    <span className="font-semibold text-white">{act.actorName}</span>
                    <span className="text-zinc-500 font-mono text-[11px]">({act.actorEmail})</span>
                  </div>

                  <div className="flex items-center gap-2 text-zinc-500 text-[11px] font-mono" title={act.timestamp}>
                    <Clock className="w-3.5 h-3.5" />
                    <span>{new Date(act.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>

                <div className="mt-2 text-xs text-zinc-300 font-mono flex items-center gap-2">
                  <span className="capitalize font-semibold text-emerald-400">{act.action}</span>
                  <span className="text-white font-bold bg-zinc-950 px-2 py-0.5 rounded border border-zinc-800">
                    {act.target}
                  </span>
                  {act.environment && (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 font-sans capitalize">
                      {act.environment}
                    </span>
                  )}
                </div>

                {act.details && (
                  <p className="mt-1.5 text-xs text-zinc-400 font-sans">{act.details}</p>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
