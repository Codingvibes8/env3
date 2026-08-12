import { create } from 'zustand';
import { 
  Project, 
  Secret, 
  TeamMember, 
  ActivityEntry, 
  Environment, 
  ActiveTab, 
  ViewState, 
  AuthMode,
  User,
  Role
} from './types';
import { 
  initialProjects, 
  initialSecrets, 
  initialTeamMembers, 
  initialActivities,
  currentUserDemo 
} from './seed';

interface State {
  // Navigation & Auth
  viewState: ViewState;
  authMode: AuthMode;
  user: User | null;
  activeTab: ActiveTab;
  
  // Data
  projects: Project[];
  activeProjectId: string;
  activeEnvironment: Environment;
  secrets: Record<string, Secret[]>;
  teamMembers: Record<string, TeamMember[]>;
  activities: Record<string, ActivityEntry[]>;
  
  // Search & Global state
  searchQuery: string;
  
  // Actions - View & Navigation
  setViewState: (view: ViewState) => void;
  setAuthMode: (mode: AuthMode) => void;
  setActiveTab: (tab: ActiveTab) => void;
  setActiveProject: (projectId: string) => void;
  setActiveEnvironment: (env: Environment) => void;
  setSearchQuery: (query: string) => void;
  
  // Auth Actions
  login: (email?: string) => void;
  logout: () => void;
  
  // Project Actions
  createProject: (name: string, description: string) => void;
  updateProject: (projectId: string, name: string, slug: string, webhookUrl?: string) => void;
  
  // Secret Actions
  addSecret: (secret: Omit<Secret, 'id' | 'projectId' | 'updatedAt' | 'updatedBy'>) => void;
  updateSecret: (id: string, updates: Partial<Omit<Secret, 'id' | 'projectId'>>) => void;
  deleteSecret: (id: string) => void;
  
  // Team Actions
  inviteTeamMember: (name: string, email: string, role: Role) => void;
  updateMemberRole: (memberId: string, role: Role) => void;
  removeTeamMember: (memberId: string) => void;
}

export const useStore = create<State>((set, get) => ({
  viewState: 'landing',
  authMode: 'login',
  user: null,
  activeTab: 'secrets',
  
  projects: initialProjects,
  activeProjectId: initialProjects[0].id,
  activeEnvironment: 'development',
  secrets: initialSecrets,
  teamMembers: initialTeamMembers,
  activities: initialActivities,
  
  searchQuery: '',
  
  setViewState: (viewState) => set({ viewState }),
  setAuthMode: (authMode) => set({ authMode }),
  setActiveTab: (activeTab) => set({ activeTab }),
  setActiveProject: (activeProjectId) => set({ activeProjectId }),
  setActiveEnvironment: (activeEnvironment) => set({ activeEnvironment }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  
  login: (email) => {
    const user = {
      ...currentUserDemo,
      email: email || currentUserDemo.email,
    };
    set({ user, viewState: 'dashboard' });
  },
  
  logout: () => set({ user: null, viewState: 'landing' }),
  
  createProject: (name, description) => {
    const newId = `proj_${Date.now()}`;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const now = new Date().toISOString();
    
    const newProject: Project = {
      id: newId,
      name,
      slug,
      description,
      apiToken: `ev_live_${Math.random().toString(36).substring(2, 15)}`,
      createdAt: now,
      updatedAt: now,
    };

    const actor = get().user?.name || 'Alex Rivera';
    const actorEmail = get().user?.email || 'you@envvault.dev';
    const ownerMember: TeamMember = {
      id: `mem_${Date.now()}`,
      projectId: newId,
      userId: get().user?.id || 'usr_owner_1',
      name: actor,
      email: actorEmail,
      role: 'owner',
      avatarUrl: get().user?.avatarUrl,
      joinedAt: now,
      lastActive: 'Just now',
    };

    const initialActivity: ActivityEntry = {
      id: `act_${Date.now()}`,
      projectId: newId,
      actorName: actor,
      actorEmail: actorEmail,
      action: 'created',
      target: name,
      timestamp: now,
      details: 'Initialized project workspace',
    };

    set((state) => ({
      projects: [newProject, ...state.projects],
      activeProjectId: newId,
      secrets: { ...state.secrets, [newId]: [] },
      teamMembers: { ...state.teamMembers, [newId]: [ownerMember] },
      activities: { ...state.activities, [newId]: [initialActivity] },
    }));
  },

  updateProject: (projectId, name, slug, webhookUrl) => {
    const now = new Date().toISOString();
    const actor = get().user?.name || 'Alex Rivera';
    const actorEmail = get().user?.email || 'you@envvault.dev';

    const activity: ActivityEntry = {
      id: `act_${Date.now()}`,
      projectId,
      actorName: actor,
      actorEmail,
      action: 'updated',
      target: name,
      timestamp: now,
      details: 'Updated project settings',
    };

    set((state) => ({
      projects: state.projects.map((p) =>
        p.id === projectId ? { ...p, name, slug, webhookUrl, updatedAt: now } : p
      ),
      activities: {
        ...state.activities,
        [projectId]: [activity, ...(state.activities[projectId] || [])],
      },
    }));
  },

  addSecret: (secretData) => {
    const projectId = get().activeProjectId;
    const now = new Date().toISOString();
    const actor = get().user?.name || 'Alex Rivera';
    const actorEmail = get().user?.email || 'you@envvault.dev';
    
    const newSecret: Secret = {
      ...secretData,
      id: `sec_${Date.now()}`,
      projectId,
      updatedAt: now,
      updatedBy: actor,
    };

    const activity: ActivityEntry = {
      id: `act_${Date.now()}`,
      projectId,
      actorName: actor,
      actorEmail,
      action: 'created',
      target: secretData.key,
      environment: get().activeEnvironment,
      timestamp: now,
      details: `Created secret ${secretData.key}`,
    };

    set((state) => ({
      secrets: {
        ...state.secrets,
        [projectId]: [newSecret, ...(state.secrets[projectId] || [])],
      },
      activities: {
        ...state.activities,
        [projectId]: [activity, ...(state.activities[projectId] || [])],
      },
    }));
  },

  updateSecret: (id, updates) => {
    const projectId = get().activeProjectId;
    const now = new Date().toISOString();
    const actor = get().user?.name || 'Alex Rivera';
    const actorEmail = get().user?.email || 'you@envvault.dev';

    const currentSecrets = get().secrets[projectId] || [];
    const existing = currentSecrets.find((s) => s.id === id);

    if (!existing) return;

    const updatedSecret: Secret = {
      ...existing,
      ...updates,
      updatedAt: now,
      updatedBy: actor,
    };

    const activity: ActivityEntry = {
      id: `act_${Date.now()}`,
      projectId,
      actorName: actor,
      actorEmail,
      action: 'updated',
      target: existing.key,
      environment: get().activeEnvironment,
      timestamp: now,
      details: `Updated values for ${existing.key}`,
    };

    set((state) => ({
      secrets: {
        ...state.secrets,
        [projectId]: (state.secrets[projectId] || []).map((s) =>
          s.id === id ? updatedSecret : s
        ),
      },
      activities: {
        ...state.activities,
        [projectId]: [activity, ...(state.activities[projectId] || [])],
      },
    }));
  },

  deleteSecret: (id) => {
    const projectId = get().activeProjectId;
    const now = new Date().toISOString();
    const actor = get().user?.name || 'Alex Rivera';
    const actorEmail = get().user?.email || 'you@envvault.dev';

    const currentSecrets = get().secrets[projectId] || [];
    const targetSecret = currentSecrets.find((s) => s.id === id);
    if (!targetSecret) return;

    const activity: ActivityEntry = {
      id: `act_${Date.now()}`,
      projectId,
      actorName: actor,
      actorEmail,
      action: 'deleted',
      target: targetSecret.key,
      environment: get().activeEnvironment,
      timestamp: now,
      details: `Deleted key ${targetSecret.key}`,
    };

    set((state) => ({
      secrets: {
        ...state.secrets,
        [projectId]: (state.secrets[projectId] || []).filter((s) => s.id !== id),
      },
      activities: {
        ...state.activities,
        [projectId]: [activity, ...(state.activities[projectId] || [])],
      },
    }));
  },

  inviteTeamMember: (name, email, role) => {
    const projectId = get().activeProjectId;
    const now = new Date().toISOString();
    const actor = get().user?.name || 'Alex Rivera';
    const actorEmail = get().user?.email || 'you@envvault.dev';

    const newMember: TeamMember = {
      id: `mem_${Date.now()}`,
      projectId,
      userId: `usr_${Date.now()}`,
      name,
      email,
      role,
      joinedAt: now,
      lastActive: 'Invited',
    };

    const activity: ActivityEntry = {
      id: `act_${Date.now()}`,
      projectId,
      actorName: actor,
      actorEmail,
      action: 'invited',
      target: email,
      timestamp: now,
      details: `Invited as ${role}`,
    };

    set((state) => ({
      teamMembers: {
        ...state.teamMembers,
        [projectId]: [...(state.teamMembers[projectId] || []), newMember],
      },
      activities: {
        ...state.activities,
        [projectId]: [activity, ...(state.activities[projectId] || [])],
      },
    }));
  },

  updateMemberRole: (memberId, role) => {
    const projectId = get().activeProjectId;
    const now = new Date().toISOString();
    const actor = get().user?.name || 'Alex Rivera';
    const actorEmail = get().user?.email || 'you@envvault.dev';

    const members = get().teamMembers[projectId] || [];
    const member = members.find((m) => m.id === memberId);
    if (!member) return;

    const activity: ActivityEntry = {
      id: `act_${Date.now()}`,
      projectId,
      actorName: actor,
      actorEmail,
      action: 'role-changed',
      target: member.email,
      timestamp: now,
      details: `Changed role to ${role}`,
    };

    set((state) => ({
      teamMembers: {
        ...state.teamMembers,
        [projectId]: (state.teamMembers[projectId] || []).map((m) =>
          m.id === memberId ? { ...m, role } : m
        ),
      },
      activities: {
        ...state.activities,
        [projectId]: [activity, ...(state.activities[projectId] || [])],
      },
    }));
  },

  removeTeamMember: (memberId) => {
    const projectId = get().activeProjectId;
    const now = new Date().toISOString();
    const actor = get().user?.name || 'Alex Rivera';
    const actorEmail = get().user?.email || 'you@envvault.dev';

    const members = get().teamMembers[projectId] || [];
    const member = members.find((m) => m.id === memberId);
    if (!member) return;

    const activity: ActivityEntry = {
      id: `act_${Date.now()}`,
      projectId,
      actorName: actor,
      actorEmail,
      action: 'removed',
      target: member.email,
      timestamp: now,
      details: `Removed from project`,
    };

    set((state) => ({
      teamMembers: {
        ...state.teamMembers,
        [projectId]: (state.teamMembers[projectId] || []).filter(
          (m) => m.id !== memberId
        ),
      },
      activities: {
        ...state.activities,
        [projectId]: [activity, ...(state.activities[projectId] || [])],
      },
    }));
  },
}));
