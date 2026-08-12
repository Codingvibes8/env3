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
  Role,
  GlobalSecret
} from './types';
import { 
  initialProjects, 
  initialSecrets, 
  initialTeamMembers, 
  initialActivities,
  currentUserDemo,
  initialGlobalSecrets
} from './seed';
import { supabase, isSupabaseConfigured } from './supabase';
import { toast } from 'sonner';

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
  globalSecrets: GlobalSecret[];
  isLiveSupabase: boolean;
  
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
  login: (email?: string, password?: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  initSupabase: () => void;
  loadSupabaseData: () => Promise<void>;
  
  // Project Actions
  createProject: (name: string, description: string) => Promise<void>;
  updateProject: (projectId: string, name: string, slug: string, webhookUrl?: string) => Promise<void>;
  
  // Secret Actions
  addSecret: (secret: Omit<Secret, 'id' | 'projectId' | 'updatedAt' | 'updatedBy'>) => Promise<void>;
  updateSecret: (id: string, updates: Partial<Omit<Secret, 'id' | 'projectId'>>) => Promise<void>;
  deleteSecret: (id: string) => Promise<void>;
  
  // Global Secret Actions
  addGlobalSecret: (secret: Omit<GlobalSecret, 'id' | 'updatedAt' | 'updatedBy'>) => Promise<void>;
  updateGlobalSecret: (id: string, updates: Partial<Omit<GlobalSecret, 'id'>>) => Promise<void>;
  deleteGlobalSecret: (id: string) => Promise<void>;
  
  // Team Actions
  inviteTeamMember: (name: string, email: string, role: Role) => Promise<void>;
  updateMemberRole: (memberId: string, role: Role) => Promise<void>;
  removeTeamMember: (memberId: string) => Promise<void>;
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
  globalSecrets: initialGlobalSecrets,
  isLiveSupabase: isSupabaseConfigured,
  
  searchQuery: '',
  
  setViewState: (viewState) => set({ viewState }),
  setAuthMode: (authMode) => set({ authMode }),
  setActiveTab: (activeTab) => set({ activeTab }),
  setActiveProject: (activeProjectId) => set({ activeProjectId }),
  setActiveEnvironment: (activeEnvironment) => set({ activeEnvironment }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  
  initSupabase: () => {
    if (!supabase || !isSupabaseConfigured) return;

    supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const mappedUser: User = {
          id: session.user.id,
          email: session.user.email || '',
          name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User',
          avatarUrl: session.user.user_metadata?.avatar_url,
        };
        set({ user: mappedUser, viewState: 'dashboard' });
        await get().loadSupabaseData();
      } else {
        set({ 
          user: null, 
          viewState: 'landing',
          projects: [],
          secrets: {},
          teamMembers: {},
          activities: { global: [] },
          globalSecrets: [],
        });
      }
    });
  },

  loadSupabaseData: async () => {
    if (!supabase || !isSupabaseConfigured || !get().user) return;
    const userId = get().user?.id;

    try {
      const { data: memberRows, error: memberErr } = await supabase
        .from('project_members')
        .select(`
          role,
          project_id,
          projects:project_id (
            id,
            name,
            slug,
            description,
            api_token,
            webhook_url,
            created_at,
            updated_at
          )
        `);

      if (memberErr) throw memberErr;

      const projectList: Project[] = [];
      const teamMap: Record<string, TeamMember[]> = {};

      memberRows?.forEach((row: any) => {
        if (row.projects) {
          projectList.push({
            id: row.projects.id,
            name: row.projects.name,
            slug: row.projects.slug,
            description: row.projects.description || '',
            apiToken: row.projects.api_token,
            webhookUrl: row.projects.webhook_url || undefined,
            createdAt: row.projects.created_at,
            updatedAt: row.projects.updated_at,
          });
        }
      });

      const projectIds = projectList.map((p) => p.id);

      if (projectIds.length > 0) {
        const { data: secretRows, error: secretErr } = await supabase
          .from('secrets')
          .select('*')
          .in('project_id', projectIds);

        if (secretErr) throw secretErr;

        const secretsMap: Record<string, Secret[]> = {};
        projectIds.forEach((pid) => { secretsMap[pid] = []; });

        secretRows?.forEach((s: any) => {
          secretsMap[s.project_id] = secretsMap[s.project_id] || [];
          secretsMap[s.project_id].push({
            id: s.id,
            projectId: s.project_id,
            key: s.key,
            values: s.values,
            isSensitive: s.is_sensitive,
            note: s.note || undefined,
            updatedAt: s.updated_at,
            updatedBy: s.updated_by || 'System',
          });
        });

        const { data: allMembers, error: membersErr } = await supabase
          .from('project_members')
          .select(`
            id,
            project_id,
            user_id,
            role,
            created_at,
            profiles:user_id (
              name,
              email,
              avatar_url
            )
          `)
          .in('project_id', projectIds);

        if (membersErr) throw membersErr;

        projectIds.forEach((pid) => { teamMap[pid] = []; });
        allMembers?.forEach((m: any) => {
          teamMap[m.project_id] = teamMap[m.project_id] || [];
          teamMap[m.project_id].push({
            id: m.id,
            projectId: m.project_id,
            userId: m.user_id,
            name: m.profiles?.name || m.profiles?.email?.split('@')[0] || 'Colleague',
            email: m.profiles?.email || '',
            role: m.role,
            avatarUrl: m.profiles?.avatar_url || undefined,
            joinedAt: m.created_at,
            lastActive: 'Active',
          });
        });

        const { data: activityRows, error: activityErr } = await supabase
          .from('activity')
          .select('*')
          .in('project_id', [...projectIds, 'global'])
          .order('created_at', { ascending: false });

        if (activityErr) throw activityErr;

        const activitiesMap: Record<string, ActivityEntry[]> = { global: [] };
        projectIds.forEach((pid) => { activitiesMap[pid] = []; });

        activityRows?.forEach((act: any) => {
          activitiesMap[act.project_id] = activitiesMap[act.project_id] || [];
          activitiesMap[act.project_id].push({
            id: act.id,
            projectId: act.project_id,
            actorName: act.actor_name,
            actorEmail: act.actor_email,
            action: act.action as any,
            target: act.target,
            environment: act.environment || undefined,
            timestamp: act.created_at,
            details: act.details || undefined,
          });
        });

        set({
          projects: projectList,
          secrets: secretsMap,
          teamMembers: teamMap,
          activities: activitiesMap,
        });

        if (projectList.length > 0 && (!get().activeProjectId || !projectIds.includes(get().activeProjectId))) {
          set({ activeProjectId: projectList[0].id });
        }
      } else {
        set({
          projects: [],
          secrets: {},
          teamMembers: {},
          activities: { global: [] },
        });
      }

      const { data: globalSecretRows, error: globalSecretErr } = await supabase
        .from('global_secrets')
        .select('*')
        .eq('user_id', userId);

      if (globalSecretErr) throw globalSecretErr;

      const globalSecretsList: GlobalSecret[] = (globalSecretRows || []).map((s: any) => ({
        id: s.id,
        key: s.key,
        value: s.value,
        category: s.category,
        provider: s.provider || undefined,
        isSensitive: s.is_sensitive,
        note: s.note || undefined,
        updatedAt: s.updated_at,
        updatedBy: get().user?.name || 'You',
      }));

      set({ globalSecrets: globalSecretsList });

    } catch (e: any) {
      console.error('Error loading Supabase data:', e);
      toast.error(`Database Error: ${e.message}`);
    }
  },

  login: async (email, password) => {
    if (!supabase || !isSupabaseConfigured) {
      const user = {
        ...currentUserDemo,
        email: email || currentUserDemo.email,
      };
      set({ user, viewState: 'dashboard' });
      return;
    }

    if (password) {
      const { error } = await supabase.auth.signInWithPassword({
        email: email || '',
        password,
      });
      if (error) throw error;
    } else {
      const { error } = await supabase.auth.signInWithOtp({
        email: email || '',
        options: {
          emailRedirectTo: window.location.origin,
        }
      });
      if (error) throw error;
    }
  },
  
  signUp: async (email, password) => {
    if (!supabase || !isSupabaseConfigured) {
      const user = {
        ...currentUserDemo,
        email,
      };
      set({ user, viewState: 'dashboard' });
      return;
    }

    const { error } = await supabase.auth.signUp({
      email,
      password,
    });
    if (error) throw error;
  },

  logout: async () => {
    if (supabase && isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    set({ user: null, viewState: 'landing' });
  },
  
  createProject: async (name, description) => {
    const actor = get().user?.name || 'Alex Rivera';
    const actorEmail = get().user?.email || 'you@envvault.dev';
    const userId = get().user?.id || '';

    if (supabase && isSupabaseConfigured && userId) {
      try {
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
        const apiToken = `ev_live_${Math.random().toString(36).substring(2, 15)}`;
        
        const { data: project, error: projErr } = await supabase
          .from('projects')
          .insert([{ name, slug, description, api_token: apiToken }])
          .select()
          .single();
        if (projErr) throw projErr;

        const { error: memErr } = await supabase
          .from('project_members')
          .insert([{ project_id: project.id, user_id: userId, role: 'owner' }]);
        if (memErr) throw memErr;

        await supabase.from('activity').insert([{
          project_id: project.id,
          actor_id: userId,
          actor_name: actor,
          actor_email: actorEmail,
          action: 'created',
          target: name,
          details: 'Initialized project workspace'
        }]);

        await get().loadSupabaseData();
        set({ activeProjectId: project.id });
      } catch (e: any) {
        toast.error(`Database error: ${e.message}`);
      }
      return;
    }

    // Fallback/Mock Mode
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

  updateProject: async (projectId, name, slug, webhookUrl) => {
    const actor = get().user?.name || 'Alex Rivera';
    const actorEmail = get().user?.email || 'you@envvault.dev';
    const userId = get().user?.id;

    if (supabase && isSupabaseConfigured) {
      try {
        const { error: updateErr } = await supabase
          .from('projects')
          .update({ name, slug, webhook_url: webhookUrl })
          .eq('id', projectId);
        if (updateErr) throw updateErr;

        await supabase.from('activity').insert([{
          project_id: projectId,
          actor_id: userId,
          actor_name: actor,
          actor_email: actorEmail,
          action: 'updated',
          target: name,
          details: 'Updated project settings'
        }]);

        await get().loadSupabaseData();
      } catch (e: any) {
        toast.error(`Database error: ${e.message}`);
      }
      return;
    }

    // Fallback/Mock Mode
    const now = new Date().toISOString();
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

  addSecret: async (secretData) => {
    const projectId = get().activeProjectId;
    const actor = get().user?.name || 'Alex Rivera';
    const actorEmail = get().user?.email || 'you@envvault.dev';
    const userId = get().user?.id;

    if (supabase && isSupabaseConfigured) {
      try {
        const { error: addErr } = await supabase
          .from('secrets')
          .insert([{
            project_id: projectId,
            key: secretData.key,
            values: secretData.values,
            is_sensitive: secretData.isSensitive,
            note: secretData.note,
            updated_by: userId
          }]);
        if (addErr) throw addErr;

        await supabase.from('activity').insert([{
          project_id: projectId,
          actor_id: userId,
          actor_name: actor,
          actor_email: actorEmail,
          action: 'created',
          target: secretData.key,
          environment: get().activeEnvironment,
          details: `Created secret ${secretData.key}`
        }]);

        await get().loadSupabaseData();
      } catch (e: any) {
        toast.error(`Database error: ${e.message}`);
      }
      return;
    }

    // Fallback/Mock Mode
    const now = new Date().toISOString();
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

  updateSecret: async (id, updates) => {
    const projectId = get().activeProjectId;
    const actor = get().user?.name || 'Alex Rivera';
    const actorEmail = get().user?.email || 'you@envvault.dev';
    const userId = get().user?.id;

    if (supabase && isSupabaseConfigured) {
      try {
        const currentSecrets = get().secrets[projectId] || [];
        const existing = currentSecrets.find((s) => s.id === id);
        if (!existing) return;

        const { error: updateErr } = await supabase
          .from('secrets')
          .update({
            values: updates.values,
            is_sensitive: updates.isSensitive,
            note: updates.note,
            updated_by: userId
          })
          .eq('id', id);
        if (updateErr) throw updateErr;

        await supabase.from('activity').insert([{
          project_id: projectId,
          actor_id: userId,
          actor_name: actor,
          actor_email: actorEmail,
          action: 'updated',
          target: existing.key,
          environment: get().activeEnvironment,
          details: `Updated values for ${existing.key}`
        }]);

        await get().loadSupabaseData();
      } catch (e: any) {
        toast.error(`Database error: ${e.message}`);
      }
      return;
    }

    // Fallback/Mock Mode
    const now = new Date().toISOString();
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

  deleteSecret: async (id) => {
    const projectId = get().activeProjectId;
    const actor = get().user?.name || 'Alex Rivera';
    const actorEmail = get().user?.email || 'you@envvault.dev';
    const userId = get().user?.id;

    if (supabase && isSupabaseConfigured) {
      try {
        const currentSecrets = get().secrets[projectId] || [];
        const targetSecret = currentSecrets.find((s) => s.id === id);
        if (!targetSecret) return;

        const { error: deleteErr } = await supabase
          .from('secrets')
          .delete()
          .eq('id', id);
        if (deleteErr) throw deleteErr;

        await supabase.from('activity').insert([{
          project_id: projectId,
          actor_id: userId,
          actor_name: actor,
          actor_email: actorEmail,
          action: 'deleted',
          target: targetSecret.key,
          environment: get().activeEnvironment,
          details: `Deleted key ${targetSecret.key}`
        }]);

        await get().loadSupabaseData();
      } catch (e: any) {
        toast.error(`Database error: ${e.message}`);
      }
      return;
    }

    // Fallback/Mock Mode
    const now = new Date().toISOString();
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

  addGlobalSecret: async (secretData) => {
    const actor = get().user?.name || 'Alex Rivera';
    const actorEmail = get().user?.email || 'you@envvault.dev';
    const userId = get().user?.id;

    if (supabase && isSupabaseConfigured && userId) {
      try {
        const { error: addErr } = await supabase
          .from('global_secrets')
          .insert([{
            user_id: userId,
            key: secretData.key,
            value: secretData.value,
            category: secretData.category,
            provider: secretData.provider,
            is_sensitive: secretData.isSensitive,
            note: secretData.note
          }]);
        if (addErr) throw addErr;

        await supabase.from('activity').insert([{
          project_id: 'global',
          actor_id: userId,
          actor_name: actor,
          actor_email: actorEmail,
          action: 'created',
          target: secretData.key,
          details: `Created global secret ${secretData.key}`
        }]);

        await get().loadSupabaseData();
      } catch (e: any) {
        toast.error(`Database error: ${e.message}`);
      }
      return;
    }

    // Fallback/Mock Mode
    const now = new Date().toISOString();
    const newSecret: GlobalSecret = {
      ...secretData,
      id: `glob_sec_${Date.now()}`,
      updatedAt: now,
      updatedBy: actor,
    };

    const activity: ActivityEntry = {
      id: `act_${Date.now()}`,
      projectId: 'global',
      actorName: actor,
      actorEmail: actorEmail,
      action: 'created',
      target: secretData.key,
      timestamp: now,
      details: `Created global secret ${secretData.key}`,
    };

    set((state) => ({
      globalSecrets: [newSecret, ...state.globalSecrets],
      activities: {
        ...state.activities,
        global: [activity, ...(state.activities['global'] || [])],
      },
    }));
  },

  updateGlobalSecret: async (id, updates) => {
    const actor = get().user?.name || 'Alex Rivera';
    const actorEmail = get().user?.email || 'you@envvault.dev';
    const userId = get().user?.id;

    if (supabase && isSupabaseConfigured) {
      try {
        const existing = get().globalSecrets.find((s) => s.id === id);
        if (!existing) return;

        const { error: updateErr } = await supabase
          .from('global_secrets')
          .update({
            value: updates.value,
            category: updates.category,
            provider: updates.provider,
            is_sensitive: updates.isSensitive,
            note: updates.note
          })
          .eq('id', id);
        if (updateErr) throw updateErr;

        await supabase.from('activity').insert([{
          project_id: 'global',
          actor_id: userId,
          actor_name: actor,
          actor_email: actorEmail,
          action: 'updated',
          target: existing.key,
          details: `Updated value for global secret ${existing.key}`
        }]);

        await get().loadSupabaseData();
      } catch (e: any) {
        toast.error(`Database error: ${e.message}`);
      }
      return;
    }

    // Fallback/Mock Mode
    const now = new Date().toISOString();
    const existing = get().globalSecrets.find((s) => s.id === id);
    if (!existing) return;

    const updatedSecret: GlobalSecret = {
      ...existing,
      ...updates,
      updatedAt: now,
      updatedBy: actor,
    };

    const activity: ActivityEntry = {
      id: `act_${Date.now()}`,
      projectId: 'global',
      actorName: actor,
      actorEmail,
      action: 'updated',
      target: existing.key,
      timestamp: now,
      details: `Updated value for global secret ${existing.key}`,
    };

    set((state) => ({
      globalSecrets: state.globalSecrets.map((s) =>
        s.id === id ? updatedSecret : s
      ),
      activities: {
        ...state.activities,
        global: [activity, ...(state.activities['global'] || [])],
      },
    }));
  },

  deleteGlobalSecret: async (id) => {
    const actor = get().user?.name || 'Alex Rivera';
    const actorEmail = get().user?.email || 'you@envvault.dev';
    const userId = get().user?.id;

    if (supabase && isSupabaseConfigured) {
      try {
        const targetSecret = get().globalSecrets.find((s) => s.id === id);
        if (!targetSecret) return;

        const { error: deleteErr } = await supabase
          .from('global_secrets')
          .delete()
          .eq('id', id);
        if (deleteErr) throw deleteErr;

        await supabase.from('activity').insert([{
          project_id: 'global',
          actor_id: userId,
          actor_name: actor,
          actor_email: actorEmail,
          action: 'deleted',
          target: targetSecret.key,
          details: `Deleted global secret ${targetSecret.key}`
        }]);

        await get().loadSupabaseData();
      } catch (e: any) {
        toast.error(`Database error: ${e.message}`);
      }
      return;
    }

    // Fallback/Mock Mode
    const now = new Date().toISOString();
    const targetSecret = get().globalSecrets.find((s) => s.id === id);
    if (!targetSecret) return;

    const activity: ActivityEntry = {
      id: `act_${Date.now()}`,
      projectId: 'global',
      actorName: actor,
      actorEmail,
      action: 'deleted',
      target: targetSecret.key,
      timestamp: now,
      details: `Deleted global secret ${targetSecret.key}`,
    };

    set((state) => ({
      globalSecrets: state.globalSecrets.filter((s) => s.id !== id),
      activities: {
        ...state.activities,
        global: [activity, ...(state.activities['global'] || [])],
      },
    }));
  },

  inviteTeamMember: async (name, email, role) => {
    const projectId = get().activeProjectId;
    const actor = get().user?.name || 'Alex Rivera';
    const actorEmail = get().user?.email || 'you@envvault.dev';
    const userId = get().user?.id;

    if (supabase && isSupabaseConfigured) {
      try {
        const { data: profile, error: profErr } = await supabase
          .from('profiles')
          .select('id')
          .eq('email', email)
          .maybeSingle();
        
        if (profErr) throw profErr;
        
        if (!profile) {
          toast.error(`User "${email}" is not registered in EnvVault yet. In live mode, members must sign up first.`);
          return;
        }

        const { error: addErr } = await supabase
          .from('project_members')
          .insert([{ project_id: projectId, user_id: profile.id, role }]);
        
        if (addErr) {
          if (addErr.code === '23505') {
            toast.error('This user is already a member of this project');
          } else {
            throw addErr;
          }
          return;
        }

        await supabase.from('activity').insert([{
          project_id: projectId,
          actor_id: userId,
          actor_name: actor,
          actor_email: actorEmail,
          action: 'invited',
          target: email,
          details: `Invited as ${role}`
        }]);

        await get().loadSupabaseData();
      } catch (e: any) {
        toast.error(`Database error: ${e.message}`);
      }
      return;
    }

    // Fallback/Mock Mode
    const now = new Date().toISOString();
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

  updateMemberRole: async (memberId, role) => {
    const projectId = get().activeProjectId;
    const actor = get().user?.name || 'Alex Rivera';
    const actorEmail = get().user?.email || 'you@envvault.dev';
    const userId = get().user?.id;

    if (supabase && isSupabaseConfigured) {
      try {
        const members = get().teamMembers[projectId] || [];
        const member = members.find((m) => m.id === memberId);
        if (!member) return;

        const { error: updateErr } = await supabase
          .from('project_members')
          .update({ role })
          .eq('id', memberId);
        if (updateErr) throw updateErr;

        await supabase.from('activity').insert([{
          project_id: projectId,
          actor_id: userId,
          actor_name: actor,
          actor_email: actorEmail,
          action: 'role-changed',
          target: member.email,
          details: `Changed role to ${role}`
        }]);

        await get().loadSupabaseData();
      } catch (e: any) {
        toast.error(`Database error: ${e.message}`);
      }
      return;
    }

    // Fallback/Mock Mode
    const now = new Date().toISOString();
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

  removeTeamMember: async (memberId) => {
    const projectId = get().activeProjectId;
    const actor = get().user?.name || 'Alex Rivera';
    const actorEmail = get().user?.email || 'you@envvault.dev';
    const userId = get().user?.id;

    if (supabase && isSupabaseConfigured) {
      try {
        const members = get().teamMembers[projectId] || [];
        const member = members.find((m) => m.id === memberId);
        if (!member) return;

        const { error: deleteErr } = await supabase
          .from('project_members')
          .delete()
          .eq('id', memberId);
        if (deleteErr) throw deleteErr;

        await supabase.from('activity').insert([{
          project_id: projectId,
          actor_id: userId,
          actor_name: actor,
          actor_email: actorEmail,
          action: 'removed',
          target: member.email,
          details: `Removed from project`
        }]);

        await get().loadSupabaseData();
      } catch (e: any) {
        toast.error(`Database error: ${e.message}`);
      }
      return;
    }

    // Fallback/Mock Mode
    const now = new Date().toISOString();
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
