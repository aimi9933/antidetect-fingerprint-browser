/**
 * Integration Test: Database Operations
 * Tests database initialization and CRUD operations
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { SQLiteDatabase, initializeDatabase } from '../../database/sqlite.js'
import { v4 as uuidv4 } from 'uuid'

describe('Database Integration Tests', () => {
  let db: SQLiteDatabase

  beforeAll(() => {
    db = initializeDatabase({ memory: true })
  })

  afterAll(() => {
    db.close()
  })

  describe('Database Initialization', () => {
    it('should connect to database', () => {
      expect(db.isConnected()).toBe(true)
    })

    it('should have correct schema version', () => {
      expect(db.getSchemaVersion()).toBe(1)
    })
  })

  describe('Profile CRUD Operations', () => {
    it('should create a profile', () => {
      const id = uuidv4()
      const timestamp = new Date().toISOString()

      const result = db.run(
        `INSERT INTO profiles (id, name, fingerprint, proxy, user_data_dir, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, 'Test Profile', '{}', '{}', './test', 'idle', timestamp, timestamp]
      )

      expect(result.data?.changes).toBe(1)
    })

    it('should read a profile', () => {
      const id = uuidv4()
      const timestamp = new Date().toISOString()

      db.run(
        `INSERT INTO profiles (id, name, fingerprint, proxy, user_data_dir, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, 'Read Test', '{}', '{}', './test', 'idle', timestamp, timestamp]
      )

      const result = db.get(`SELECT * FROM profiles WHERE id = ?`, [id])
      expect(result.data).toBeDefined()
      expect(result.data?.name).toBe('Read Test')
    })

    it('should update a profile', () => {
      const id = uuidv4()
      const timestamp = new Date().toISOString()

      db.run(
        `INSERT INTO profiles (id, name, fingerprint, proxy, user_data_dir, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, 'Update Test', '{}', '{}', './test', 'idle', timestamp, timestamp]
      )

      db.run(`UPDATE profiles SET name = ?, updated_at = ? WHERE id = ?`, ['Updated Name', new Date().toISOString(), id])

      const result = db.get(`SELECT * FROM profiles WHERE id = ?`, [id])
      expect(result.data?.name).toBe('Updated Name')
    })

    it('should delete a profile', () => {
      const id = uuidv4()
      const timestamp = new Date().toISOString()

      db.run(
        `INSERT INTO profiles (id, name, fingerprint, proxy, user_data_dir, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, 'Delete Test', '{}', '{}', './test', 'idle', timestamp, timestamp]
      )

      db.run(`DELETE FROM profiles WHERE id = ?`, [id])

      const result = db.get(`SELECT * FROM profiles WHERE id = ?`, [id])
      expect(result.data).toBeUndefined()
    })

    it('should list profiles', () => {
      // Create multiple profiles
      for (let i = 0; i < 3; i++) {
        const id = uuidv4()
        const timestamp = new Date().toISOString()
        db.run(
          `INSERT INTO profiles (id, name, fingerprint, proxy, user_data_dir, status, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [id, `List Test ${i}`, '{}', '{}', './test', 'idle', timestamp, timestamp]
        )
      }

      const result = db.query(`SELECT * FROM profiles WHERE name LIKE 'List Test%'`)
      expect((result.data || []).length).toBe(3)
    })
  })

  describe('Proxy CRUD Operations', () => {
    it('should create a proxy', () => {
      const id = uuidv4()
      const timestamp = new Date().toISOString()

      const result = db.run(
        `INSERT INTO proxies (id, protocol, host, port, is_alive, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [id, 'http', '192.168.1.1', 8080, 1, timestamp, timestamp]
      )

      expect(result.data?.changes).toBe(1)
    })

    it('should list proxies with filter', () => {
      const id = uuidv4()
      const timestamp = new Date().toISOString()

      db.run(
        `INSERT INTO proxies (id, protocol, host, port, is_alive, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [id, 'socks5', '192.168.1.2', 1080, 1, timestamp, timestamp]
      )

      const result = db.query(`SELECT * FROM proxies WHERE protocol = ?`, ['socks5'])
      expect((result.data || []).length).toBeGreaterThanOrEqual(1)
    })
  })

  describe('Transaction Support', () => {
    it('should execute transaction', () => {
      const result = db.transaction(() => {
        const id1 = uuidv4()
        const id2 = uuidv4()
        const timestamp = new Date().toISOString()

        db.run(
          `INSERT INTO profiles (id, name, fingerprint, proxy, user_data_dir, status, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [id1, 'Transaction Test 1', '{}', '{}', './test', 'idle', timestamp, timestamp]
        )

        db.run(
          `INSERT INTO profiles (id, name, fingerprint, proxy, user_data_dir, status, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [id2, 'Transaction Test 2', '{}', '{}', './test', 'idle', timestamp, timestamp]
        )

        return { success: true }
      })

      expect(result.success).toBe(true)
    })
  })
})
