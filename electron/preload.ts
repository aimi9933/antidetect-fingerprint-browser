import { contextBridge, ipcRenderer } from 'electron';

/**
 * Exposed API for renderer process
 */
const electronAPI = {
  // App methods
  app: {
    getVersion: () => ipcRenderer.invoke('app:getVersion'),
    quit: () => ipcRenderer.invoke('app:quit'),
    minimize: () => ipcRenderer.invoke('app:minimize')
  },

  // Profile methods
  profile: {
    getAll: () => ipcRenderer.invoke('profile:getAll'),
    getById: (id: string) => ipcRenderer.invoke('profile:getById', id),
    create: (data: any) => ipcRenderer.invoke('profile:create', data),
    update: (id: string, updates: any) => ipcRenderer.invoke('profile:update', id, updates),
    delete: (id: string) => ipcRenderer.invoke('profile:delete', id),
    start: (id: string) => ipcRenderer.invoke('profile:start', id),
    stop: (id: string) => ipcRenderer.invoke('profile:stop', id)
  },

  // Proxy methods
  proxy: {
    getAll: () => ipcRenderer.invoke('proxy:getAll'),
    getById: (id: string) => ipcRenderer.invoke('proxy:getById', id),
    create: (data: any) => ipcRenderer.invoke('proxy:create', data),
    update: (id: string, updates: any) => ipcRenderer.invoke('proxy:update', id, updates),
    delete: (id: string) => ipcRenderer.invoke('proxy:delete', id),
    test: (id: string) => ipcRenderer.invoke('proxy:test', id),
    verifyAll: () => ipcRenderer.invoke('proxy:verifyAll')
  },

  // Group methods
  group: {
    getAll: () => ipcRenderer.invoke('group:getAll'),
    getById: (id: string) => ipcRenderer.invoke('group:getById', id),
    create: (data: any) => ipcRenderer.invoke('group:create', data),
    update: (id: string, updates: any) => ipcRenderer.invoke('group:update', id, updates),
    delete: (id: string) => ipcRenderer.invoke('group:delete', id),
    addProfile: (groupId: string, profileId: string) =>
      ipcRenderer.invoke('group:addProfile', groupId, profileId),
    removeProfile: (groupId: string, profileId: string) =>
      ipcRenderer.invoke('group:removeProfile', groupId, profileId)
  },

  // Task methods
  task: {
    getAll: () => ipcRenderer.invoke('task:getAll'),
    getById: (id: string) => ipcRenderer.invoke('task:getById', id),
    create: (data: any) => ipcRenderer.invoke('task:create', data),
    update: (id: string, updates: any) => ipcRenderer.invoke('task:update', id, updates),
    delete: (id: string) => ipcRenderer.invoke('task:delete', id),
    start: (id: string) => ipcRenderer.invoke('task:start', id),
    stop: (id: string) => ipcRenderer.invoke('task:stop', id),
    cancel: (id: string) => ipcRenderer.invoke('task:cancel', id)
  },

  // Settings methods
  settings: {
    getAll: () => ipcRenderer.invoke('settings:getAll'),
    getByKey: (key: string) => ipcRenderer.invoke('settings:getByKey', key),
    set: (key: string, value: any) => ipcRenderer.invoke('settings:set', key, value),
    delete: (key: string) => ipcRenderer.invoke('settings:delete', key)
  },

  // Event listeners
  on: (channel: string, callback: (...args: any[]) => void) => {
    const validChannels = [
      'profile:statusChanged',
      'proxy:statusChanged',
      'task:statusChanged',
      'app:ready'
    ];

    if (validChannels.includes(channel)) {
      ipcRenderer.on(channel, (_event, ...args) => callback(...args));
    }
  },

  // Remove event listener
  removeListener: (channel: string, callback: (...args: any[]) => void) => {
    ipcRenderer.removeListener(channel, callback as any);
  }
};

/**
 * Expose the API to the renderer process
 */
contextBridge.exposeInMainWorld('electronAPI', electronAPI);

// TypeScript type declaration
declare global {
  interface Window {
    electronAPI: typeof electronAPI;
  }
}

export type ElectronAPI = typeof electronAPI;
