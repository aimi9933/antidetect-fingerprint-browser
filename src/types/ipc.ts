/**
 * IPC (Inter-Process Communication) message types
 * Used for communication between main process and renderer process
 */

/**
 * Profile-related IPC channels
 */
export type ProfileIPCChannel =
  | 'profile:getAll'
  | 'profile:getById'
  | 'profile:create'
  | 'profile:update'
  | 'profile:delete'
  | 'profile:start'
  | 'profile:stop';

/**
 * Proxy-related IPC channels
 */
export type ProxyIPCChannel =
  | 'proxy:getAll'
  | 'proxy:getById'
  | 'proxy:create'
  | 'proxy:update'
  | 'proxy:delete'
  | 'proxy:test'
  | 'proxy:verifyAll';

/**
 * Group-related IPC channels
 */
export type GroupIPCChannel =
  | 'group:getAll'
  | 'group:getById'
  | 'group:create'
  | 'group:update'
  | 'group:delete'
  | 'group:addProfile'
  | 'group:removeProfile';

/**
 * Task-related IPC channels
 */
export type TaskIPCChannel =
  | 'task:getAll'
  | 'task:getById'
  | 'task:create'
  | 'task:update'
  | 'task:delete'
  | 'task:start'
  | 'task:stop'
  | 'task:cancel';

/**
 * Settings-related IPC channels
 */
export type SettingsIPCChannel =
  | 'settings:getAll'
  | 'settings:getByKey'
  | 'settings:set'
  | 'settings:delete';

/**
 * General IPC channels
 */
export type GeneralIPCChannel = 'app:getVersion' | 'app:quit' | 'app:minimize';

/**
 * All IPC channels
 */
export type IPCChannel =
  | ProfileIPCChannel
  | ProxyIPCChannel
  | GroupIPCChannel
  | TaskIPCChannel
  | SettingsIPCChannel
  | GeneralIPCChannel;

/**
 * IPC request message
 */
export interface IPCRequest<T = any> {
  channel: IPCChannel;
  payload?: T;
  id?: string; // Request ID for tracking responses
}

/**
 * IPC response message
 */
export interface IPCResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
  id?: string; // Request ID matching the request
}

/**
 * IPC event payload types
 */
export interface ProfileCreatePayload {
  name: string;
  fingerprint: any;
  proxy?: any;
}

export interface ProfileUpdatePayload {
  id: string;
  updates: Partial<{
    name: string;
    fingerprint: any;
    proxy: any;
    status: 'idle' | 'running' | 'stopped';
  }>;
}

export interface ProxyCreatePayload {
  protocol: 'http' | 'socks5';
  host: string;
  port: number;
  username?: string;
  password?: string;
}

export interface ProxyTestPayload {
  id: string;
}

export interface GroupCreatePayload {
  name: string;
  description?: string;
  color?: string;
}

export interface GroupAddProfilePayload {
  groupId: string;
  profileId: string;
}

export interface TaskCreatePayload {
  profileId: string;
  name: string;
  type: string;
  config: Record<string, any>;
  scheduledAt?: Date;
}

export interface SettingsSetPayload {
  key: string;
  value: any;
  type?: 'string' | 'number' | 'boolean' | 'json';
}
