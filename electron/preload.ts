import { contextBridge, ipcRenderer } from 'electron';
import { IPCChannel, IPCRequest, IPCResponse, IPCEvent } from '../src/types/ipc.js';

const api = {
  send: (channel: IPCChannel, payload?: any): Promise<any> => {
    return new Promise((resolve, reject) => {
      const requestId = Math.random().toString(36).substring(2, 15);

      const listener = (_event: any, response: IPCResponse) => {
        if (response.id === requestId) {
          ipcRenderer.removeListener(IPCChannel.RESPONSE, listener);
          if (response.success) {
            resolve(response.data);
          } else {
            reject(new Error(response.error || 'Unknown error'));
          }
        }
      };

      ipcRenderer.on(IPCChannel.RESPONSE, listener);
      ipcRenderer.send(channel, requestId, payload);
    });
  },

  on: (channel: IPCChannel, callback: (payload: any) => void) => {
    ipcRenderer.on(channel, (_event, payload) => callback(payload));
    return () => ipcRenderer.removeListener(channel, callback);
  },

  once: (channel: IPCChannel, callback: (payload: any) => void) => {
    ipcRenderer.once(channel, (_event, payload) => callback(payload));
  },

  removeAllListeners: (channel: IPCChannel) => {
    ipcRenderer.removeAllListeners(channel);
  },
};

contextBridge.exposeInMainWorld('electronAPI', api);

export type ElectronAPI = typeof api;
