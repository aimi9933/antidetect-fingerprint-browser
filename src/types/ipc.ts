import { Profile, CreateProfileDto, UpdateProfileDto } from './profile';
import { Proxy, CreateProxyDto } from './proxy';
import { Group, CreateGroupDto } from './group';

// Export types for reference (these are used in the file)
export type { UpdateProxyDto } from './proxy';
export type { UpdateGroupDto } from './group';

export type IpcChannel =
  | 'profile:get-all'
  | 'profile:get-by-id'
  | 'profile:create'
  | 'profile:update'
  | 'profile:delete'
  | 'profile:start'
  | 'profile:stop'
  | 'profile:status-changed'
  | 'proxy:get-all'
  | 'proxy:get-by-id'
  | 'proxy:create'
  | 'proxy:update'
  | 'proxy:delete'
  | 'proxy:verify'
  | 'proxy:status-changed'
  | 'group:get-all'
  | 'group:get-by-id'
  | 'group:create'
  | 'group:update'
  | 'group:delete'
  | 'group:add-profile'
  | 'group:remove-profile'
  | 'group:updated'
  | 'app:get-config'
  | 'app:set-config'
  | 'app:get-logs'
  | 'app:export-data'
  | 'app:import-data'
  | 'app:notification';

export interface IpcRequest {
  channel: IpcChannel;
  data?: any;
}

export interface IpcResponse {
  success: boolean;
  data?: any;
  error?: string;
}

// Profile IPC types
export interface ProfileGetAllResponse {
  profiles: Profile[];
}

export interface ProfileGetByIdRequest {
  id: string;
}

export interface ProfileGetByIdResponse {
  profile: Profile;
}

export interface ProfileCreateRequest {
  profile: CreateProfileDto;
}

export interface ProfileCreateResponse {
  profile: Profile;
}

export interface ProfileUpdateRequest {
  id: string;
  updates: UpdateProfileDto;
}

export interface ProfileUpdateResponse {
  profile: Profile;
}

export interface ProfileDeleteRequest {
  id: string;
}

// Proxy IPC types
export interface ProxyGetAllResponse {
  proxies: Proxy[];
}

export interface ProxyCreateRequest {
  proxy: CreateProxyDto;
}

export interface ProxyCreateResponse {
  proxy: Proxy;
}

// Group IPC types
export interface GroupGetAllResponse {
  groups: Group[];
}

export interface GroupCreateRequest {
  group: CreateGroupDto;
}

export interface GroupCreateResponse {
  group: Group;
}
