export interface IpcResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface IpcHandlers {
  'profile:list': () => Promise<IpcResponse<any[]>>;
  'profile:get': (id: string) => Promise<IpcResponse<any>>;
  'profile:create': (profile: any) => Promise<IpcResponse<any>>;
  'profile:update': (id: string, profile: any) => Promise<IpcResponse<any>>;
  'profile:delete': (id: string) => Promise<IpcResponse<void>>;
  'profile:start': (id: string) => Promise<IpcResponse<void>>;
  'profile:stop': (id: string) => Promise<IpcResponse<void>>;
}
