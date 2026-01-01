/**
 * Profile-related type definitions
 */

export type ProfileStatus = 'idle' | 'running' | 'stopped';

export interface Fingerprint {
  userAgent: string;
  screenResolution: [number, number];
  timezone: string;
  language: string;
  hardwareConcurrency: number;
  deviceMemory: number;
  platformName: string;
  canvasFingerprint: string;
  webglRenderer: string;
  audioContext: {
    sampleRate: number;
    channels: number;
  };
  fonts: string[];
  acceptLanguage: string;
  referrerPolicy: string;
  cookiePolicy: string;
  webrtcIPHandling: 'default' | 'mangle_all' | 'mangle_local';
  [key: string]: any;
}

export type ProxyProtocol = 'http' | 'socks5' | 'none';

export interface ProxyConfig {
  protocol: ProxyProtocol;
  host: string;
  port: number;
  username?: string;
  password?: string;
  verifyAt?: Date;
  isAlive?: boolean;
}

export interface Profile {
  id: string;
  name: string;
  fingerprint: Fingerprint;
  proxy?: ProxyConfig;
  userDataDir: string;
  status: ProfileStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateProfileDTO {
  name: string;
  fingerprint: Fingerprint;
  proxy?: ProxyConfig;
  userDataDir?: string;
}

export interface UpdateProfileDTO {
  name?: string;
  fingerprint?: Fingerprint;
  proxy?: ProxyConfig;
  status?: ProfileStatus;
}
