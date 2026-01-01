/**
 * Proxy Types
 * Defines the structure for proxy configurations
 */

import { ProxyProtocol } from './profile'

// Database proxy entity
export interface Proxy {
  id: string
  protocol: ProxyProtocol
  host: string
  port: number
  username?: string | null
  password?: string | null
  verifyAt?: Date | string | null
  isAlive?: boolean | null
  failureCount?: number | null
  lastTestedAt?: Date | string | null
  createdAt: Date | string
  updatedAt: Date | string
}

// Proxy creation input
export interface CreateProxyInput {
  protocol: ProxyProtocol
  host: string
  port: number
  username?: string
  password?: string
}

// Proxy update input
export interface UpdateProxyInput {
  protocol?: ProxyProtocol
  host?: string
  port?: number
  username?: string
  password?: string
}

// Proxy verification result
export interface ProxyVerifyResult {
  id: string
  isAlive: boolean
  verifyAt: Date
  error?: string
}

// Proxy list response
export interface ProxyListResponse {
  proxies: Proxy[]
  total: number
  page: number
  pageSize: number
}

// Proxy filter options
export interface ProxyFilter {
  protocol?: ProxyProtocol
  isAlive?: boolean
  search?: string
  page?: number
  pageSize?: number
}

// Proxy with connection info
export interface ProxyWithConnection extends Proxy {
  connectionString: string
  displayString: string
}
