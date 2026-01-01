/**
 * Proxy API Service
 * API calls for proxy management
 */

import api from './client'
import type {
  Proxy,
  ProxyListResponse,
  CreateProxyInput,
  UpdateProxyInput,
  ApiResponse
} from '../types'

const BASE_URL = '/proxies'

export const proxyApi = {
  /**
   * Get all proxies with pagination
   */
  async list(params?: {
    page?: number
    pageSize?: number
    protocol?: string
    isAlive?: boolean
    search?: string
  }): Promise<ApiResponse<ProxyListResponse>> {
    return api.get<ProxyListResponse>(BASE_URL, params)
  },

  /**
   * Get a single proxy by ID
   */
  async get(id: string): Promise<ApiResponse<Proxy>> {
    return api.get<Proxy>(`${BASE_URL}/${id}`)
  },

  /**
   * Create a new proxy
   */
  async create(data: CreateProxyInput): Promise<ApiResponse<Proxy>> {
    return api.post<Proxy>(BASE_URL, data)
  },

  /**
   * Update an existing proxy
   */
  async update(id: string, data: UpdateProxyInput): Promise<ApiResponse<void>> {
    return api.put<void>(`${BASE_URL}/${id}`, data)
  },

  /**
   * Delete a proxy
   */
  async delete(id: string): Promise<ApiResponse<void>> {
    return api.delete<void>(`${BASE_URL}/${id}`)
  },

  /**
   * Verify a proxy
   */
  async verify(id: string): Promise<ApiResponse<{ isAlive: boolean }>> {
    return api.post(`${BASE_URL}/${id}/verify`)
  },

  /**
   * Batch verify multiple proxies
   */
  async batchVerify(ids: string[]): Promise<ApiResponse<{ verified: number }>> {
    return api.post(`${BASE_URL}/batch/verify`, { ids })
  },

  /**
   * Get proxy statistics
   */
  async getStats(): Promise<ApiResponse<{ total: number; alive: number; dead: number }>> {
    return api.get(`${BASE_URL}/stats`)
  }
}

export default proxyApi
