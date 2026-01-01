import { contextBridge, ipcRenderer } from 'electron';

/**
 * Expose protected methods that allow the renderer process to use
 * the ipcRenderer without exposing the entire object
 */
contextBridge.exposeInMainWorld('electronAPI', {
  // App API
  health: () => ipcRenderer.invoke('app:health'),
  getConfig: () => ipcRenderer.invoke('app:getConfig'),

  // Profile API
  profiles: {
    getAll: () => ipcRenderer.invoke('profiles:getAll'),
    getById: (id: string) => ipcRenderer.invoke('profiles:getById', id),
    create: (data: any) => ipcRenderer.invoke('profiles:create', data),
    update: (id: string, updates: any) => ipcRenderer.invoke('profiles:update', id, updates),
    delete: (id: string) => ipcRenderer.invoke('profiles:delete', id),
  },

  // Proxy API
  proxies: {
    getAll: () => ipcRenderer.invoke('proxies:getAll'),
    create: (data: any) => ipcRenderer.invoke('proxies:create', data),
  },

  // Group API
  groups: {
    getAll: () => ipcRenderer.invoke('groups:getAll'),
    create: (data: any) => ipcRenderer.invoke('groups:create', data),
  },
});

/**
 * TypeScript declaration for the exposed API
 */
declare global {
  interface Window {
    electronAPI: {
      health: () => Promise<any>;
      getConfig: () => Promise<any>;
      profiles: {
        getAll: () => Promise<any[]>;
        getById: (id: string) => Promise<any>;
        create: (data: any) => Promise<any>;
        update: (id: string, updates: any) => Promise<any>;
        delete: (id: string) => Promise<any>;
      };
      proxies: {
        getAll: () => Promise<any[]>;
        create: (data: any) => Promise<any>;
      };
      groups: {
        getAll: () => Promise<any[]>;
        create: (data: any) => Promise<any>;
      };
    };
  }
}
