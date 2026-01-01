/**
 * Profile API Service
 * API calls for browser profile management
 */

import api from './client'
import type {
  Profile,
  ProfileListResponse,
  CreateProfileInput,
  UpdateProfileInput,
  ApiResponse
} from '../types'

const BASE_URL = '/profiles'

export const profileApi = {
  /**
   * Get all profiles with pagination
   */
  async list(params?: {
    page?: number
    pageSize?: number
    status?: string
    groupId?: string
    search?: string
  }): Promise<ApiResponse<ProfileListResponse>> {
    return api.get<ProfileListResponse>(BASE_URL, params)
  },

  /**
   * Get a single profile by ID
   */
  async get(id: string): Promise<ApiResponse<Profile>> {
    return api.get<Profile>(`${BASE_URL}/${id}`)
  },

  /**
   * Create a new profile
   */
  async create(data: CreateProfileInput): Promise<ApiResponse<Profile>> {
    return api.post<Profile>(BASE_URL, data)
  },

  /**
   * Update an existing profile
   */
  async update(id: string, data: UpdateProfileInput): Promise<ApiResponse<void>> {
    return api.put<void>(`${BASE_URL}/${id}`, data)
  },

  /**
   * Delete a profile
   */
  async delete(id: string): Promise<ApiResponse<void>> {
    return api.delete<void>(`${BASE_URL}/${id}`)
  },

  /**
   * Start a profile (launch browser)
   */
  async start(id: string, options?: { headless?: boolean }): Promise<ApiResponse<{ instanceId: string; port: number; pid: number }>> {
    return api.post(`${BASE_URL}/${id}/start`, options)
  },

  /**
   * Stop a profile (close browser)
   */
  async stop(id: string): Promise<ApiResponse<void>> {
    return api.post<void>(`${BASE_URL}/${id}/stop`)
  },

  /**
   * Duplicate a profile
   */
  async duplicate(id: string): Promise<ApiResponse<{ id: string; name: string }>> {
    return api.post(`${BASE_URL}/${id}/duplicate`)
  }
}

export default profileApi
