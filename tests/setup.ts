/**
 * Vitest Setup
 * Global test configuration and utilities
 */

import { config } from '@vue/test-utils'
import { vi } from 'vitest'

// Set test environment
process.env.NODE_ENV = 'test'

// Mock console for cleaner test output
global.console = {
  ...console,
  log: vi.fn(),
  debug: vi.fn(),
  info: vi.fn(),
  warn: vi.fn(),
  error: vi.fn()
}

// Global test timeout
vi.setConfig({
  testTimeout: 10000
})

// Cleanup after each test
afterEach(() => {
  vi.clearAllMocks()
})
