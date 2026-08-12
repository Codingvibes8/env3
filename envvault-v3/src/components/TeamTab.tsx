'use client';

import React, { useState } from 'react';
import { 
  Users, 
  Crown, 
  ShieldCheck, 
  User, 
  UserPlus, 
  MoreVertical, 
  Trash2, 
  X,
  Shield,
  Check
} from 'lucide-react';
import { useStore } from '@/src/lib/store';
import { Role, TeamMember } from '@/src/lib/types';
import { toast } from 'sonner';

export const TeamTab: React.FC = () => {
  const {
    activeProjectId,
    teamMembers,
    inviteTeamMember,
    updateMemberRole,
    removeTeamMember,
    user,
  } = useStore();

  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<Role>('member');
  const [memberToRemove, setMemberToRemove] = useState<TeamMember | null>(null);

  const members = teamMembers[activeProjectId] || [];

  const ownerCount = members.filter((m) => m.role === 'owner').length;
  const adminCount = members.filter((m) => m.role === 'admin').length;
  const memberCount = members.filter((m) => m.role === 'member').length;

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteName.trim() || !inviteEmail.trim()) {
      toast.error('Name and Email are required');
      return;
    }
    inviteTeamMember(inviteName.trim(), inviteEmail.trim(), inviteRole);
    toast.success(`Invited ${inviteEmail} as ${inviteRole}`);
    setInviteName('');
    setInviteEmail('');
    setInviteRole('member');
    setIsInviteModalOpen(false);
  };

  const handleRemoveConfirm = () => {
    if (memberToRemove) {
      if (memberToRemove.role === 'owner') {
        toast.error('Project owners cannot be removed.');
        setMemberToRemove(null);
        return;
      }
      if (user && memberToRemove.email === user.email) {
        toast.error('You cannot remove yourself from the project.');
        setMemberToRemove(null);
        return;
      }
      removeTeamMember(memberToRemove.id);
      toast.success(`Removed ${memberToRemove.name} from project`);
      setMemberToRemove(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-800/80">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Users className="w-6 h-6 text-emerald-400" /> Team Access & RBAC
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Manage developer permissions and key access for this project.
          </p>
        </div>

        <button
          onClick={() => setIsInviteModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs transition-all shadow-md shadow-emerald-500/20 flex items-center gap-1.5 self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" /> Invite member
        </button>
      </div>

      {/* Role Distribution Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-[oklch(0.20_0.006_240)] border border-zinc-800 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center">
            <Crown className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-white font-mono">{ownerCount}</div>
            <div className="text-xs text-zinc-400 font-medium">Project Owner{ownerCount > 1 ? 's' : ''}</div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[oklch(0.20_0.006_240)] border border-zinc-800 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-white font-mono">{adminCount}</div>
            <div className="text-xs text-zinc-400 font-medium">Administrators</div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[oklch(0.20_0.006_240)] border border-zinc-800 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-zinc-800 text-zinc-400 flex items-center justify-center">
            <User className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-white font-mono">{memberCount}</div>
            <div className="text-xs text-zinc-400 font-medium">Developers & Members</div>
          </div>
        </div>
      </div>

      {/* Desktop Members Table */}
      <div className="hidden md:block rounded-2xl bg-[oklch(0.20_0.006_240)] border border-zinc-800 overflow-hidden">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-950/40 text-[11px] font-mono text-zinc-400 uppercase tracking-wider">
              <th className="py-3 px-4">Member</th>
              <th className="py-3 px-4">Role</th>
              <th className="py-3 px-4">Joined Date</th>
              <th className="py-3 px-4">Last Active</th>
              <th className="py-3 px-4 text-right">Manage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60 font-sans">
            {members.map((member) => (
              <tr key={member.id} className="hover:bg-zinc-900/40 transition-colors">
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center font-bold text-emerald-400 text-xs">
                      {member.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-semibold text-white">{member.name}</div>
                      <div className="text-[11px] text-zinc-400 font-mono">{member.email}</div>
                    </div>
                  </div>
                </td>

                <td className="py-3.5 px-4">
                  {member.role === 'owner' && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 text-[11px] font-medium">
                      <Crown className="w-3.5 h-3.5" /> Owner
                    </span>
                  )}
                  {member.role === 'admin' && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[11px] font-medium">
                      <ShieldCheck className="w-3.5 h-3.5" /> Admin
                    </span>
                  )}
                  {member.role === 'member' && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-800 text-zinc-400 border border-zinc-700 text-[11px] font-medium">
                      <User className="w-3.5 h-3.5" /> Member
                    </span>
                  )}
                </td>

                <td className="py-3.5 px-4 text-zinc-400 font-mono text-[11px]">
                  {new Date(member.joinedAt).toLocaleDateString()}
                </td>

                <td className="py-3.5 px-4 text-zinc-400 font-mono text-[11px]">
                  {member.lastActive}
                </td>

                <td className="py-3.5 px-4 text-right">
                  {member.role !== 'owner' && (
                    <div className="flex items-center justify-end gap-2">
                      <select
                        value={member.role}
                        onChange={(e) => updateMemberRole(member.id, e.target.value as Role)}
                        className="px-2 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-[11px] font-mono text-zinc-300 focus:outline-none"
                      >
                        <option value="admin">Admin</option>
                        <option value="member">Member</option>
                      </select>

                      <button
                        onClick={() => setMemberToRemove(member)}
                        className="p-1.5 rounded-lg bg-zinc-900 hover:bg-rose-500/10 text-zinc-400 hover:text-rose-400 transition-colors"
                        title="Remove member"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Members Cards Stack */}
      <div className="md:hidden space-y-3">
        {members.map((member) => (
          <div key={member.id} className="p-4 rounded-xl bg-[oklch(0.20_0.006_240)] border border-zinc-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center font-bold text-emerald-400 text-xs">
                  {member.name.charAt(0)}
                </div>
                <div>
                  <div className="font-semibold text-white text-xs">{member.name}</div>
                  <div className="text-[10px] text-zinc-400 font-mono">{member.email}</div>
                </div>
              </div>

              {member.role === 'owner' ? (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30">Owner</span>
              ) : member.role === 'admin' ? (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">Admin</span>
              ) : (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400">Member</span>
              )}
            </div>

            {member.role !== 'owner' && (
              <div className="flex items-center justify-between pt-2 border-t border-zinc-800">
                <span className="text-[10px] text-zinc-500 font-mono">Last active: {member.lastActive}</span>
                <button
                  onClick={() => setMemberToRemove(member)}
                  className="text-xs text-rose-400 hover:underline"
                >
                  Remove
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Invite Member Dialog */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[oklch(0.20_0.006_240)] border border-zinc-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-emerald-400" /> Invite Team Member
              </h3>
              <button onClick={() => setIsInviteModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleInviteSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  placeholder="e.g. Marcus Brody"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="marcus@envvault.dev"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60 font-mono"
                />
              </div>

              {/* Role Picker Visual Cards */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-zinc-300">Select Role Level</label>
                <div className="space-y-2">
                  {[
                    {
                      id: 'admin' as Role,
                      title: 'Administrator',
                      desc: 'Full read/write access to all secrets and team management',
                      icon: ShieldCheck,
                      color: 'text-emerald-400',
                    },
                    {
                      id: 'member' as Role,
                      title: 'Developer Member',
                      desc: 'Read-only access to secrets in permitted environments',
                      icon: User,
                      color: 'text-zinc-400',
                    },
                  ].map((r) => {
                    const isSelected = inviteRole === r.id;
                    const Icon = r.icon;
                    return (
                      <div
                        key={r.id}
                        onClick={() => setInviteRole(r.id)}
                        className={`p-3 rounded-xl border cursor-pointer transition-all flex items-start gap-3 ${
                          isSelected
                            ? 'bg-zinc-950 border-emerald-500/60 shadow-sm'
                            : 'bg-zinc-950/40 border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        <div className={`p-1.5 rounded-lg bg-zinc-900 ${r.color} mt-0.5`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1">
                          <div className="text-xs font-semibold text-white flex items-center justify-between">
                            <span>{r.title}</span>
                            {isSelected && <Check className="w-4 h-4 text-emerald-400" />}
                          </div>
                          <div className="text-[10px] text-zinc-400 mt-0.5">{r.desc}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsInviteModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold"
                >
                  Send Invitation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Remove Member AlertDialog */}
      {memberToRemove && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[oklch(0.20_0.006_240)] border border-rose-500/40 rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <div className="text-center space-y-2">
              <div className="w-10 h-10 rounded-full bg-rose-500/10 text-rose-400 flex items-center justify-center mx-auto border border-rose-500/20">
                <Trash2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Remove Team Member?</h3>
              <p className="text-xs text-zinc-400">
                Revoke access for <strong className="text-white">{memberToRemove.name}</strong> ({memberToRemove.email}) from this project workspace.
              </p>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setMemberToRemove(null)}
                className="w-1/2 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleRemoveConfirm}
                className="w-1/2 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md shadow-rose-600/20"
              >
                Remove Member
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
