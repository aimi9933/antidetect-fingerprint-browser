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
  audioContext: { sampleRate: number; channels: number };
  fonts: string[];
  acceptLanguage: string;
  referrerPolicy: string;
  cookiePolicy: string;
  webrtcIPHandling: 'default' | 'mangle_all' | 'mangle_local';
  [key: string]: any;
}

export interface ProxyConfig {
  protocol: 'http' | 'socks5' | 'none';
  host: string;
  port: number;
  username?: string;
  password?: string;
  verifyAt?: string;
  isAlive?: boolean;
}

export interface Profile {
  id: string;
  name: string;
  fingerprint: Fingerprint;
  proxy: ProxyConfig;
  userDataDir: string;
  status: 'idle' | 'running' | 'stopped';
  createdAt: string;
  updatedAt: string;
}

export interface Proxy {
  id: string;
  protocol: 'http' | 'socks5';
  host: string;
  port: number;
  username?: string;
  password?: string;
  verifyAt?: string;
  isAlive?: boolean;
  failureCount?: number;
  lastTestedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Group {
  id: string;
  name: string;
  description?: string;
  color?: string;
  profileCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileGroup {
  profileId: string;
  groupId: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
