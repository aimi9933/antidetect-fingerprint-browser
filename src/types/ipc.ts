/**
 * IPC (Inter-Process Communication) type definitions
 */

export interface IPCMessage<T = any> {
  channel: string;
  data?: T;
}

// Profile IPC messages
export interface GetProfilesRequest {
  filter?: {
    status?: string;
    groupId?: string;
  };
}

export interface CreateProfileRequest {
  name: string;
  fingerprint?: any;
  proxy?: any;
}

export interface UpdateProfileRequest {
  id: string;
  updates: any;
}

export interface DeleteProfileRequest {
  id: string;
}

// Proxy IPC messages
export interface GetProxiesRequest {
  filter?: {
    protocol?: string;
    isAlive?: boolean;
  };
}

export interface CreateProxyRequest {
  protocol: string;
  host: string;
  port: number;
  username?: string;
  password?: string;
}

export interface TestProxyRequest {
  id: string;
}

// Group IPC messages
export interface GetGroupsRequest {
  includeProfileCount?: boolean;
}

export interface CreateGroupRequest {
  name: string;
  description?: string;
  color?: string;
}

// Task IPC messages
export interface GetTasksRequest {
  filter?: {
    profileId?: string;
    status?: string;
  };
}

export interface CreateTaskRequest {
  type: string;
  profileId: string;
  config?: any;
}
