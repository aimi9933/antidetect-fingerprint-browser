import {
  Profile,
  Fingerprint,
  ProxyConfig,
  Proxy,
  Group,
  ProfileGroup,
  User,
  Task,
  Setting,
} from '../../database/schema.js';

export type { Profile, Fingerprint, ProxyConfig, Proxy, Group, ProfileGroup, User, Task, Setting };

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ProfileFilters {
  status?: 'idle' | 'running' | 'stopped';
  groupId?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface ProxyFilters {
  protocol?: 'http' | 'socks5';
  isAlive?: boolean;
  page?: number;
  pageSize?: number;
}

export interface CreateProfileDTO {
  name: string;
  fingerprint?: Partial<Fingerprint>;
  proxy?: Partial<ProxyConfig>;
}

export interface UpdateProfileDTO {
  name?: string;
  fingerprint?: Partial<Fingerprint>;
  proxy?: Partial<ProxyConfig>;
  status?: 'idle' | 'running' | 'stopped';
}

export interface CreateProxyDTO {
  protocol: 'http' | 'socks5';
  host: string;
  port: number;
  username?: string;
  password?: string;
}

export interface UpdateProxyDTO {
  protocol?: 'http' | 'socks5';
  host?: string;
  port?: number;
  username?: string;
  password?: string;
  isAlive?: boolean;
}

export interface CreateGroupDTO {
  name: string;
  description?: string;
  color?: string;
}

export interface UpdateGroupDTO {
  name?: string;
  description?: string;
  color?: string;
}

export interface CreateTaskDTO {
  type: 'automation' | 'batch' | 'scheduled';
  profileId: string;
  config: Record<string, any>;
}

export interface UpdateTaskDTO {
  status?: 'pending' | 'running' | 'completed' | 'failed';
  result?: Record<string, any>;
  error?: string;
}
