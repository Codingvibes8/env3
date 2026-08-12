export type Environment = 'development' | 'staging' | 'production';

export type Role = 'owner' | 'admin' | 'member';

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
}

export interface Project {
  id: string;
  name: string;
  slug: string;
  description: string;
  apiToken: string;
  webhookUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Secret {
  id: string;
  projectId: string;
  key: string;
  values: {
    development?: string;
    staging?: string;
    production?: string;
  };
  isSensitive: boolean;
  note?: string;
  updatedAt: string;
  updatedBy: string;
}

export interface TeamMember {
  id: string;
  projectId: string;
  userId: string;
  name: string;
  email: string;
  role: Role;
  avatarUrl?: string;
  joinedAt: string;
  lastActive: string;
}

export interface ActivityEntry {
  id: string;
  projectId: string;
  actorName: string;
  actorEmail: string;
  action: 'created' | 'updated' | 'deleted' | 'invited' | 'removed' | 'role-changed';
  target: string;
  environment?: Environment;
  timestamp: string;
  details?: string;
}

export type ActiveTab = 'secrets' | 'diff' | 'team' | 'activity' | 'settings' | 'agent-harness';
export type ViewState = 'landing' | 'auth' | 'dashboard';
export type AuthMode = 'login' | 'signup';

export interface GlobalSecret {
  id: string;
  key: string;
  value: string;
  category: 'llm' | 'harness' | 'subscription' | 'other';
  provider?: string;
  isSensitive: boolean;
  note?: string;
  updatedAt: string;
  updatedBy: string;
}

