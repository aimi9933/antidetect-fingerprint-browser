import { contextBridge, ipcRenderer } from 'electron';
import type {
  IpcResponse,
  IpcChannel,
} from '../src/types/ipc';

const api = {
  // Profile operations
  profiles: {
    getAll: (): Promise<IpcResponse> =>
      ipcRenderer.invoke('profile:get-all'),
    getById: (id: string): Promise<IpcResponse> =>
      ipcRenderer.invoke('profile:get-by-id', id),
    create: (data: any): Promise<IpcResponse> =>
      ipcRenderer.invoke('profile:create', data),
    update: (id: string, updates: any): Promise<IpcResponse> =>
      ipcRenderer.invoke('profile:update', id, updates),
    delete: (id: string): Promise<IpcResponse> =>
      ipcRenderer.invoke('profile:delete', id),
    start: (id: string): Promise<IpcResponse> =>
      ipcRenderer.invoke('profile:start', id),
    stop: (id: string): Promise<IpcResponse> =>
      ipcRenderer.invoke('profile:stop', id),
  },

  // Proxy operations
  proxies: {
    getAll: (): Promise<IpcResponse> =>
      ipcRenderer.invoke('proxy:get-all'),
    getById: (id: string): Promise<IpcResponse> =>
      ipcRenderer.invoke('proxy:get-by-id', id),
    create: (data: any): Promise<IpcResponse> =>
      ipcRenderer.invoke('proxy:create', data),
    update: (id: string, updates: any): Promise<IpcResponse> =>
      ipcRenderer.invoke('proxy:update', id, updates),
    delete: (id: string): Promise<IpcResponse> =>
      ipcRenderer.invoke('proxy:delete', id),
    verify: (id: string): Promise<IpcResponse> =>
      ipcRenderer.invoke('proxy:verify', id),
  },

  // Group operations
  groups: {
    getAll: (): Promise<IpcResponse> =>
      ipcRenderer.invoke('group:get-all'),
    getById: (id: string): Promise<IpcResponse> =>
      ipcRenderer.invoke('group:get-by-id', id),
    create: (data: any): Promise<IpcResponse> =>
      ipcRenderer.invoke('group:create', data),
    update: (id: string, updates: any): Promise<IpcResponse> =>
      ipcRenderer.invoke('group:update', id, updates),
    delete: (id: string): Promise<IpcResponse> =>
      ipcRenderer.invoke('group:delete', id),
    addProfile: (groupId: string, profileId: string): Promise<IpcResponse> =>
      ipcRenderer.invoke('group:add-profile', groupId, profileId),
    removeProfile: (groupId: string, profileId: string): Promise<IpcResponse> =>
      ipcRenderer.invoke('group:remove-profile', groupId, profileId),
  },

  // App operations
  app: {
    getConfig: (): Promise<IpcResponse> =>
      ipcRenderer.invoke('app:get-config'),
    setConfig: (updates: Record<string, any>): Promise<IpcResponse> =>
      ipcRenderer.invoke('app:set-config', updates),
    getLogs: (): Promise<IpcResponse> =>
      ipcRenderer.invoke('app:get-logs'),
    exportData: (): Promise<IpcResponse> =>
      ipcRenderer.invoke('app:export-data'),
    importData: (filePath: string): Promise<IpcResponse> =>
      ipcRenderer.invoke('app:import-data', filePath),
  },
};

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  profiles: api.profiles,
  proxies: api.proxies,
  groups: api.groups,
  app: api.app,
  invoke: (channel: IpcChannel, ...args: any[]): Promise<IpcResponse> => {
    return ipcRenderer.invoke(channel, ...args);
  },
  on: (channel: IpcChannel, callback: (...args: any[]) => void) => {
    const validChannels: IpcChannel[] = [
      'profile:status-changed',
      'proxy:status-changed',
      'group:updated',
      'app:notification',
    ];
    if (validChannels.includes(channel)) {
      ipcRenderer.on(channel, (_event, ...args) => callback(...args));
    }
  },
  off: (channel: IpcChannel, callback: (...args: any[]) => void) => {
    ipcRenderer.removeListener(channel, callback as any);
  },
});

// Type declarations for the exposed API
declare global {
  interface Window {
    electronAPI: typeof api & {
      invoke: (channel: IpcChannel, ...args: any[]) => Promise<IpcResponse>;
      on: (channel: IpcChannel, callback: (...args: any[]) => void) => void;
      off: (channel: IpcChannel, callback: (...args: any[]) => void) => void;
    };
  }
}
