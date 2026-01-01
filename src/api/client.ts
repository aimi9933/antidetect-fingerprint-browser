/**
 * API Client
 * Axios-based HTTP client for backend communication
 */

import axios, { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import type { ApiResponse } from '../types'

// API base URL (can be overridden by environment)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1'

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Add auth token if available
    const token = localStorage.getItem('auth_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
apiClient.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    return response
  },
  (error) => {
    // Handle common errors
    if (error.response?.status === 401) {
      // Handle unauthorized
      console.warn('Unauthorized access')
    } else if (error.response?.status === 403) {
      // Handle forbidden
      console.warn('Forbidden access')
    } else if (error.response?.status === 404) {
      // Handle not found
      console.warn('Resource not found')
    }
    return Promise.reject(error)
  }
)

// Generic API methods
export const api = {
  // GET request
  get: <T>(url: string, params?: Record<string, unknown>): Promise<AxiosResponse<ApiResponse<T>>> => {
    return apiClient.get<ApiResponse<T>>(url, { params })
  },

  // POST request
  post: <T>(url: string, data?: unknown): Promise<AxiosResponse<ApiResponse<T>>> => {
    return apiClient.post<ApiResponse<T>>(url, data)
  },

  // PUT request
  put: <T>(url: string, data?: unknown): Promise<AxiosResponse<ApiResponse<T>>> => {
    return apiClient.put<ApiResponse<T>>(url, data)
  },

  // PATCH request
  patch: <T>(url: string, data?: unknown): Promise<AxiosResponse<ApiResponse<T>>> => {
    return apiClient.patch<ApiResponse<T>>(url, data)
  },

  // DELETE request
  delete: <T>(url: string): Promise<AxiosResponse<ApiResponse<T>>> => {
    return apiClient.delete<ApiResponse<T>>(url)
  },

  // Raw axios client
  client: apiClient
}

export default api
