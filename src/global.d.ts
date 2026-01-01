/// <reference types="vite/client" />

declare global {
  interface Window {
    electronAPI: {
      app: {
        getVersion: () => Promise<string>;
        quit: () => Promise<void>;
        minimize: () => Promise<void>;
      };
      profile: {
        getAll: () => Promise<any[]>;
        getById: (id: string) => Promise<any>;
        create: (data: any) => Promise<any>;
        update: (id: string, updates: any) => Promise<any>;
        delete: (id: string) => Promise<boolean>;
        start: (id: string) => Promise<any>;
        stop: (id: string) => Promise<any>;
      };
      proxy: {
        getAll: () => Promise<any[]>;
        getById: (id: string) => Promise<any>;
        create: (data: any) => Promise<any>;
        update: (id: string, updates: any) => Promise<any>;
        delete: (id: string) => Promise<boolean>;
        test: (id: string) => Promise<any>;
        verifyAll: () => Promise<any[]>;
      };
      group: {
        getAll: () => Promise<any[]>;
        getById: (id: string) => Promise<any>;
        create: (data: any) => Promise<any>;
        update: (id: string, updates: any) => Promise<any>;
        delete: (id: string) => Promise<boolean>;
        addProfile: (groupId: string, profileId: string) => Promise<boolean>;
        removeProfile: (groupId: string, profileId: string) => Promise<boolean>;
      };
      task: {
        getAll: () => Promise<any[]>;
        getById: (id: string) => Promise<any>;
        create: (data: any) => Promise<any>;
        update: (id: string, updates: any) => Promise<any>;
        delete: (id: string) => Promise<boolean>;
        start: (id: string) => Promise<any>;
        stop: (id: string) => Promise<any>;
        cancel: (id: string) => Promise<any>;
      };
      settings: {
        getAll: () => Promise<Record<string, any>>;
        getByKey: (key: string) => Promise<any>;
        set: (key: string, value: any) => Promise<any>;
        delete: (key: string) => Promise<boolean>;
      };
      on: (channel: string, callback: (...args: any[]) => void) => void;
      removeListener: (channel: string, callback: (...args: any[]) => void) => void;
    };
  }
}

export {};
