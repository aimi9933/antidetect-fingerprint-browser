/**
 * Test setup file for Vitest
 */
import { vi } from 'vitest';

// Mock window.electronAPI for tests
Object.defineProperty(window, 'electronAPI', {
  value: {
    app: {
      getVersion: vi.fn(() => Promise.resolve('0.1.0')),
      quit: vi.fn(() => Promise.resolve()),
      minimize: vi.fn(() => Promise.resolve())
    },
    profile: {
      getAll: vi.fn(() => Promise.resolve([])),
      getById: vi.fn(() => Promise.resolve(null)),
      create: vi.fn(() => Promise.resolve(null)),
      update: vi.fn(() => Promise.resolve(null)),
      delete: vi.fn(() => Promise.resolve(false)),
      start: vi.fn(() => Promise.resolve(null)),
      stop: vi.fn(() => Promise.resolve(null))
    },
    proxy: {
      getAll: vi.fn(() => Promise.resolve([])),
      getById: vi.fn(() => Promise.resolve(null)),
      create: vi.fn(() => Promise.resolve(null)),
      update: vi.fn(() => Promise.resolve(null)),
      delete: vi.fn(() => Promise.resolve(false)),
      test: vi.fn(() => Promise.resolve(null)),
      verifyAll: vi.fn(() => Promise.resolve([]))
    },
    group: {
      getAll: vi.fn(() => Promise.resolve([])),
      getById: vi.fn(() => Promise.resolve(null)),
      create: vi.fn(() => Promise.resolve(null)),
      update: vi.fn(() => Promise.resolve(null)),
      delete: vi.fn(() => Promise.resolve(false)),
      addProfile: vi.fn(() => Promise.resolve(false)),
      removeProfile: vi.fn(() => Promise.resolve(false))
    },
    task: {
      getAll: vi.fn(() => Promise.resolve([])),
      getById: vi.fn(() => Promise.resolve(null)),
      create: vi.fn(() => Promise.resolve(null)),
      update: vi.fn(() => Promise.resolve(null)),
      delete: vi.fn(() => Promise.resolve(false)),
      start: vi.fn(() => Promise.resolve(null)),
      stop: vi.fn(() => Promise.resolve(null)),
      cancel: vi.fn(() => Promise.resolve(null))
    },
    settings: {
      getAll: vi.fn(() => Promise.resolve({})),
      getByKey: vi.fn(() => Promise.resolve(null)),
      set: vi.fn(() => Promise.resolve(null)),
      delete: vi.fn(() => Promise.resolve(false))
    },
    on: vi.fn(),
    removeListener: vi.fn()
  },
  writable: true
});
