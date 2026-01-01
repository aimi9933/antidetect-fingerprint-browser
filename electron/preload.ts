/**
 * Preload Script
 * Bridges the renderer process with Node.js APIs through IPC
 */

import { contextBridge, ipcRenderer, IpcRendererEvent } from 'electron'
import {
  IpcChannels,
  IpcRequest,
  IpcResponse,
  ProfileCreatePayload,
  ProfileUpdatePayload,
  ProfileListPayload,
  ProfileStartPayload,
  ProxyCreatePayload,
  ProxyUpdatePayload,
  ProxyVerifyPayload,
  GroupCreatePayload,
  GroupUpdatePayload,
  BrowserStartPayload,
  SettingsGetPayload,
  SettingsSetPayload
} from '../../src/types/ipc'
import { Profile, Proxy, Group, BrowserInstanceInfo } from '../../src/types'

/**
 * IPC communication helper
 */
async function invoke<T>(
  channel: IpcChannels,
  payload?: unknown
): Promise<IpcResponse<T>> {
  return ipcRenderer.invoke(channel, payload)
}

/**
 * Listener helper for channel subscriptions
 */
function on(
  channel: IpcChannels,
  listener: (event: IpcRendererEvent, ...args: unknown[]) => void
): () => void {
  ipcRenderer.on(channel, listener)
  return () => ipcRenderer.off(channel, listener)
}

/**
 * Exposed API to the renderer process
 */
contextBridge.exposeInMainWorld('electronAPI', {
  // Profile operations
  profile: {
    create: (payload: ProfileCreatePayload) => invoke<Profile>(IpcChannels.PROFILE_CREATE, payload),
    get: (id: string) => invoke<Profile>(IpcChannels.PROFILE_GET, { id }),
    list: (payload?: ProfileListPayload) => invoke<{ profiles: Profile[]; total: number }>(
      IpcChannels.PROFILE_LIST,
      payload
    ),
    update: (payload: ProfileUpdatePayload) => invoke<Profile>(IpcChannels.PROFILE_UPDATE, payload),
    delete: (id: string) => invoke<void>(IpcChannels.PROFILE_DELETE, { id }),
    start: (payload: ProfileStartPayload) => invoke<BrowserInstanceInfo>(
      IpcChannels.PROFILE_START,
      payload
    ),
    stop: (profileId: string) => invoke<void>(IpcChannels.PROFILE_STOP, { profileId })
  },

  // Proxy operations
  proxy: {
    create: (payload: ProxyCreatePayload) => invoke<Proxy>(IpcChannels.PROXY_CREATE, payload),
    get: (id: string) => invoke<Proxy>(IpcChannels.PROXY_GET, { id }),
    list: () => invoke<{ proxies: Proxy[]; total: number }>(IpcChannels.PROXY_LIST),
    update: (payload: ProxyUpdatePayload) => invoke<Proxy>(IpcChannels.PROXY_UPDATE, payload),
    delete: (id: string) => invoke<void>(IpcChannels.PROXY_DELETE, { id }),
    verify: (payload: ProxyVerifyPayload) => invoke<{ isAlive: boolean }>(
      IpcChannels.PROXY_VERIFY,
      payload
    )
  },

  // Group operations
  group: {
    create: (payload: GroupCreatePayload) => invoke<Group>(IpcChannels.GROUP_CREATE, payload),
    get: (id: string) => invoke<Group>(IpcChannels.GROUP_GET, { id }),
    list: () => invoke<{ groups: Group[] }>(IpcChannels.GROUP_LIST),
    update: (payload: GroupUpdatePayload) => invoke<Group>(IpcChannels.GROUP_UPDATE, payload),
    delete: (id: string) => invoke<void>(IpcChannels.GROUP_DELETE, { id })
  },

  // Browser operations
  browser: {
    start: (payload: BrowserStartPayload) => invoke<BrowserInstanceInfo>(
      IpcChannels.BROWSER_START,
      payload
    ),
    stop: (profileId: string) => invoke<void>(IpcChannels.BROWSER_STOP, { profileId }),
    getStatus: (profileId: string) => invoke<BrowserInstanceInfo>(
      IpcChannels.BROWSER_GET_STATUS,
      { profileId }
    )
  },

  // Settings operations
  settings: {
    get: (key: string) => invoke<string>(IpcChannels.SETTINGS_GET, { key }),
    set: (key: string, value: string) => invoke<void>(IpcChannels.SETTINGS_SET, { key, value })
  },

  // App operations
  app: {
    quit: () => invoke<void>(IpcChannels.APP_QUIT),
    minimize: () => invoke<void>(IpcChannels.APP_MINIMIZE),
    maximize: () => invoke<void>(IpcChannels.APP_MAXIMIZE)
  },

  // Log operations
  log: {
    getRecent: (limit = 100, level?: string) => invoke<{ level: string; message: string; timestamp: string }[]>(
      IpcChannels.LOG_GET_RECENT,
      { limit, level }
    )
  },

  // Event listeners
  on: on,

  // Platform info
  platform: process.platform
})

// Type augmentation for window.electronAPI
declare global {
  interface Window {
    electronAPI: {
      profile: {
        create: (payload: ProfileCreatePayload) => Promise<IpcResponse<Profile>>
        get: (id: string) => Promise<IpcResponse<Profile>>
        list: (payload?: ProfileListPayload) => Promise<IpcResponse<{ profiles: Profile[]; total: number }>>
        update: (payload: ProfileUpdatePayload) => Promise<IpcResponse<Profile>>
        delete: (id: string) => Promise<IpcResponse<void>>
        start: (payload: ProfileStartPayload) => Promise<IpcResponse<BrowserInstanceInfo>>
        stop: (profileId: string) => Promise<IpcResponse<void>>
      }
      proxy: {
        create: (payload: ProxyCreatePayload) => Promise<IpcResponse<Proxy>>
        get: (id: string) => Promise<IpcResponse<Proxy>>
        list: () => Promise<IpcResponse<{ proxies: Proxy[]; total: number }>>
        update: (payload: ProxyUpdatePayload) => Promise<IpcResponse<Proxy>>
        delete: (id: string) => Promise<IpcResponse<void>>
        verify: (payload: ProxyVerifyPayload) => Promise<IpcResponse<{ isAlive: boolean }>>
      }
      group: {
        create: (payload: GroupCreatePayload) => Promise<IpcResponse<Group>>
        get: (id: string) => Promise<IpcResponse<Group>>
        list: () => Promise<IpcResponse<{ groups: Group[] }>>
        update: (payload: GroupUpdatePayload) => Promise<IpcResponse<Group>>
        delete: (id: string) => Promise<IpcResponse<void>>
      }
      browser: {
        start: (payload: BrowserStartPayload) => Promise<IpcResponse<BrowserInstanceInfo>>
        stop: (profileId: string) => Promise<IpcResponse<void>>
        getStatus: (profileId: string) => Promise<IpcResponse<BrowserInstanceInfo>>
      }
      settings: {
        get: (key: string) => Promise<IpcResponse<string>>
        set: (key: string, value: string) => Promise<IpcResponse<void>>
      }
      app: {
        quit: () => Promise<IpcResponse<void>>
        minimize: () => Promise<IpcResponse<void>>
        maximize: () => Promise<IpcResponse<void>>
      }
      log: {
        getRecent: (limit?: number, level?: string) => Promise<IpcResponse<{ level: string; message: string; timestamp: string }[]>>
      }
      on: (channel: IpcChannels, listener: (event: IpcRendererEvent, ...args: unknown[]) => void) => () => void
      platform: string
    }
  }
}
