export enum IPCChannel {
  // Profile operations
  PROFILE_GET_ALL = 'profile:getAll',
  PROFILE_GET_BY_ID = 'profile:getById',
  PROFILE_CREATE = 'profile:create',
  PROFILE_UPDATE = 'profile:update',
  PROFILE_DELETE = 'profile:delete',
  PROFILE_START = 'profile:start',
  PROFILE_STOP = 'profile:stop',

  // Proxy operations
  PROXY_GET_ALL = 'proxy:getAll',
  PROXY_GET_BY_ID = 'proxy:getById',
  PROXY_CREATE = 'proxy:create',
  PROXY_UPDATE = 'proxy:update',
  PROXY_DELETE = 'proxy:delete',
  PROXY_TEST = 'proxy:test',
  PROXY_TEST_ALL = 'proxy:testAll',

  // Group operations
  GROUP_GET_ALL = 'group:getAll',
  GROUP_GET_BY_ID = 'group:getById',
  GROUP_CREATE = 'group:create',
  GROUP_UPDATE = 'group:update',
  GROUP_DELETE = 'group:delete',
  GROUP_ADD_PROFILE = 'group:addProfile',
  GROUP_REMOVE_PROFILE = 'group:removeProfile',

  // Task operations
  TASK_GET_ALL = 'task:getAll',
  TASK_GET_BY_ID = 'task:getById',
  TASK_CREATE = 'task:create',
  TASK_UPDATE = 'task:update',
  TASK_DELETE = 'task:delete',
  TASK_START = 'task:start',
  TASK_STOP = 'task:stop',

  // Settings operations
  SETTINGS_GET_ALL = 'settings:getAll',
  SETTINGS_GET = 'settings:get',
  SETTINGS_SET = 'settings:set',
  SETTINGS_DELETE = 'settings:delete',

  // Database operations
  DATABASE_BACKUP = 'database:backup',
  DATABASE_RESTORE = 'database:restore',

  // System operations
  SYSTEM_GET_INFO = 'system:getInfo',
  SYSTEM_GET_LOGS = 'system:getLogs',

  // Common responses
  RESPONSE = 'response',
  ERROR = 'error',
}

export interface IPCRequest {
  id?: string;
  channel: IPCChannel;
  payload?: any;
}

export interface IPCResponse<T = any> {
  id?: string;
  success: boolean;
  data?: T;
  error?: string;
}

export interface IPCEvent {
  channel: IPCChannel;
  payload?: any;
}
