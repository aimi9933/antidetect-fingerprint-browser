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

export interface CreateProxyDto {
  protocol: ProxyProtocol;
  host: string;
  port: number;
  username?: string;
  password?: string;
}

export interface UpdateProxyDto {
  protocol?: ProxyProtocol;
  host?: string;
  port?: number;
  username?: string;
  password?: string;
  isAlive?: boolean;
  failureCount?: number;
}
