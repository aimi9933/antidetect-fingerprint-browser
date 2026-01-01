/**
 * Backend Utilities
 * Common helper functions for the backend API
 */

import { v4 as uuidv4 } from 'uuid'

/**
 * Generate a UUID
 */
export function generateId(): string {
  return uuidv4()
}

/**
 * Format date for database storage
 */
export function formatDate(date: Date = new Date()): string {
  return date.toISOString()
}

/**
 * Parse JSON field from database, returning default if null
 */
export function parseJsonField<T>(field: string | null, defaultValue: T): T {
  if (!field) return defaultValue
  try {
    return JSON.parse(field)
  } catch {
    return defaultValue
  }
}

/**
 * Stringify object for database storage
 */
export function stringifyJson(obj: unknown): string {
  return JSON.stringify(obj)
}

/**
 * Paginate results
 */
export function paginate<T>(
  items: T[],
  page: number,
  pageSize: number
): { data: T[]; total: number; page: number; pageSize: number; totalPages: number } {
  const total = items.length
  const totalPages = Math.ceil(total / pageSize)
  const offset = (page - 1) * pageSize
  const data = items.slice(offset, offset + pageSize)

  return {
    data,
    total,
    page,
    pageSize,
    totalPages
  }
}

/**
 * Sanitize search query for SQL LIKE
 */
export function sanitizeSearchQuery(query: string): string {
  return `%${query.replace(/%/g, '\\%').replace(/_/g, '\\_')}%`
}

/**
 * Validate UUID format
 */
export function isValidUUID(str: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
  return uuidRegex.test(str)
}

/**
 * Create success response
 */
export function successResponse<T>(data: T, meta?: Record<string, unknown>) {
  return {
    success: true,
    data,
    ...(meta && { meta })
  }
}

/**
 * Create error response
 */
export function errorResponse(code: string, message: string, details?: Record<string, unknown>) {
  return {
    success: false,
    error: {
      code,
      message,
      ...(details && { details })
    }
  }
}

/**
 * Sleep for specified milliseconds
 */
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * Retry a function with exponential backoff
 */
export async function retry<T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  baseDelay = 1000
): Promise<T> {
  let lastError: Error | undefined

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error as Error
      if (i < maxRetries - 1) {
        const delay = baseDelay * Math.pow(2, i)
        await sleep(delay)
      }
    }
  }

  throw lastError
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>

  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => fn(...args), delay)
  }
}

/**
 * Rate limiter
 */
export class RateLimiter {
  private tokens: number
  private lastRefill: number

  constructor(
    private maxTokens: number,
    private refillRate: number // tokens per millisecond
  ) {
    this.tokens = maxTokens
    this.lastRefill = Date.now()
  }

  async tryAcquire(): Promise<boolean> {
    this.refill()
    if (this.tokens > 0) {
      this.tokens--
      return true
    }
    return false
  }

  private refill(): void {
    const now = Date.now()
    const elapsed = now - this.lastRefill
    const tokensToAdd = Math.floor(elapsed * this.refillRate)
    this.tokens = Math.min(this.maxTokens, this.tokens + tokensToAdd)
    this.lastRefill = now
  }
}
