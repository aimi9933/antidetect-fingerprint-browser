/**
 * Proxy-related type definitions
 */

export type ProxyProtocol = 'http' | 'socks5';

export interface Proxy {
  id: string;
  protocol: ProxyProtocol;
  host: string;
  port: number;
  username?: string;
  password?: string;
  verifyAt?: Date;
  isAlive?: boolean;
  failureCount?: number;
  lastTestedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateProxyDTO {
  protocol: ProxyProtocol;
  host: string;
  port: number;
  username?: string;
  password?: string;
}

export interface UpdateProxyDTO {
  protocol?: ProxyProtocol;
  host?: string;
  port?: number;
  username?: string;
  password?: string;
  isAlive?: boolean;
  failureCount?: number;
}

export interface ProxyTestResult {
  id: string;
  isAlive: boolean;
  responseTime?: number;
  error?: string;
}
