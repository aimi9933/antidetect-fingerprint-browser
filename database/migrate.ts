/**
 * Database Migration Script
 * Run migrations to update database schema
 */

import { getDatabase, SQLiteDatabase } from './sqlite.js'
import { SCHEMA_VERSION, MIGRATIONS } from './schema.js'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

interface MigrationResult {
  success: boolean
  fromVersion: number
  toVersion: number
  error?: string
}

/**
 * Run database migrations
 */
async function runMigrations(): Promise<MigrationResult> {
  const db = getDatabase()
  const currentVersion = db.getSchemaVersion()
  const targetVersion = SCHEMA_VERSION

  console.log(`Current schema version: ${currentVersion}`)
  console.log(`Target schema version: ${targetVersion}`)

  if (currentVersion === targetVersion) {
    console.log('Database schema is up to date')
    return { success: true, fromVersion: currentVersion, toVersion: targetVersion }
  }

  if (currentVersion > targetVersion) {
    console.error('Database schema version is newer than expected')
    return {
      success: false,
      fromVersion: currentVersion,
      toVersion: targetVersion,
      error: 'Schema version mismatch - cannot downgrade'
    }
  }

  try {
    // Run migrations
    for (let version = currentVersion + 1; version <= targetVersion; version++) {
      const migration = MIGRATIONS.find(m => m.version === version)
      
      if (migration) {
        console.log(`Running migration to version ${version}...`)
        
        const dbInstance = db.getRawDatabase()
        if (dbInstance) {
          dbInstance.exec(migration.up)
        }
        
        console.log(`Migration to version ${version} completed`)
      }
    }

    console.log('All migrations completed successfully')
    return { success: true, fromVersion: currentVersion, toVersion: targetVersion }
  } catch (error) {
    console.error('Migration failed:', error)
    return {
      success: false,
      fromVersion: currentVersion,
      toVersion: targetVersion,
      error: (error as Error).message
    }
  }
}

/**
 * Reset database (drop all tables and recreate)
 */
async function resetDatabase(): Promise<void> {
  console.log('Resetting database...')
  
  const db = getDatabase()
  const dbInstance = db.getRawDatabase()
  
  if (dbInstance) {
    // Drop all tables
    dbInstance.exec(`
      DROP TABLE IF EXISTS browser_instances;
      DROP TABLE IF EXISTS profile_groups;
      DROP TABLE IF EXISTS tasks;
      DROP TABLE IF EXISTS settings;
      DROP TABLE IF EXISTS profiles;
      DROP TABLE IF EXISTS groups;
      DROP TABLE IF EXISTS proxies;
      DROP TABLE IF EXISTS users;
      DROP TABLE IF EXISTS schema_version;
    `)
  }
  
  console.log('Database reset complete')
  
  // Reinitialize
  db.close()
  const newDb = new SQLiteDatabase()
  newDb.initialize()
  
  console.log('Database reinitialized')
}

/**
 * Backup database
 */
async function backupDatabase(destination?: string): Promise<string> {
  const db = getDatabase()
  
  const defaultPath = path.resolve(process.cwd(), 'app-data', `backup-${Date.now()}.db`)
  const backupPath = destination || defaultPath
  
  await db.backup(backupPath)
  
  console.log(`Database backed up to: ${backupPath}`)
  return backupPath
}

/**
 * Get database info
 */
function getDatabaseInfo(): {
  version: number
  path: string
  connected: boolean
} {
  const db = getDatabase()
  
  return {
    version: db.getSchemaVersion(),
    path: '',
    connected: db.isConnected()
  }
}

// CLI execution
if (process.argv[1] === __filename) {
  const command = process.argv[2]
  
  switch (command) {
    case 'migrate':
      runMigrations()
        .then(result => {
          console.log('Migration result:', result)
          process.exit(result.success ? 0 : 1)
        })
        .catch(err => {
          console.error('Migration error:', err)
          process.exit(1)
        })
      break
    
    case 'reset':
      resetDatabase()
        .then(() => {
          console.log('Database reset completed')
          process.exit(0)
        })
        .catch(err => {
          console.error('Reset error:', err)
          process.exit(1)
        })
      break
    
    case 'backup':
      const backupPath = process.argv[3]
      backupDatabase(backupPath)
        .then(path => {
          console.log('Backup completed:', path)
          process.exit(0)
        })
        .catch(err => {
          console.error('Backup error:', err)
          process.exit(1)
        })
      break
    
    case 'info':
      const info = getDatabaseInfo()
      console.log('Database info:', info)
      process.exit(0)
      break
    
    default:
      console.log('Usage:')
      console.log('  npm run db:migrate [migrate|reset|backup|info]')
      process.exit(0)
  }
}

export { runMigrations, resetDatabase, backupDatabase, getDatabaseInfo }
