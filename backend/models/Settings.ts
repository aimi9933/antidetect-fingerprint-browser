import type { SQLiteDatabase } from '../../database/sqlite.js';
import type { Setting } from '../../src/types/index.js';

export class SettingsModel {
  constructor(private db: SQLiteDatabase) {}

  /**
   * Get all settings
   */
  async getAll(): Promise<Setting[]> {
    const rows = await this.db.all('SELECT * FROM settings ORDER BY key');

    return rows.map((row) => this.deserialize(row));
  }

  /**
   * Get setting by key
   */
  async getByKey(key: string): Promise<Setting | null> {
    const row = await this.db.get('SELECT * FROM settings WHERE key = ?', [key]);

    if (!row) {
      return null;
    }

    return this.deserialize(row);
  }

  /**
   * Get setting value by key with type conversion
   */
  async getValue<T = string>(key: string, defaultValue?: T): Promise<T | undefined> {
    const setting = await this.getByKey(key);

    if (!setting) {
      return defaultValue;
    }

    return this.convertValue<T>(setting.value, setting.type);
  }

  /**
   * Set a setting
   */
  async set(key: string, value: any, type: Setting['type'] = 'string'): Promise<Setting> {
    const existing = await this.getByKey(key);
    const now = new Date();

    if (existing) {
      await this.db.run(
        'UPDATE settings SET value = ?, type = ?, updated_at = ? WHERE key = ?',
        [String(value), type, now.toISOString(), key]
      );

      return {
        key,
        value: String(value),
        type,
        updatedAt: now
      };
    } else {
      await this.db.run(
        'INSERT INTO settings (key, value, type, updated_at) VALUES (?, ?, ?, ?)',
        [key, String(value), type, now.toISOString()]
      );

      return {
        key,
        value: String(value),
        type,
        updatedAt: now
      };
    }
  }

  /**
   * Set multiple settings
   */
  async setMany(settings: Array<{ key: string; value: any; type?: Setting['type'] }>): Promise<void> {
    for (const setting of settings) {
      await this.set(setting.key, setting.value, setting.type);
    }
  }

  /**
   * Delete a setting
   */
  async delete(key: string): Promise<boolean> {
    const result = await this.db.run('DELETE FROM settings WHERE key = ?', [key]);
    return (result.changes || 0) > 0;
  }

  /**
   * Get all settings as a plain object
   */
  async getAsObject(): Promise<Record<string, any>> {
    const settings = await this.getAll();
    const result: Record<string, any> = {};

    for (const setting of settings) {
      result[setting.key] = this.convertValue(setting.value, setting.type);
    }

    return result;
  }

  /**
   * Convert string value to the appropriate type
   */
  private convertValue<T>(value: string, type: Setting['type']): T {
    switch (type) {
      case 'number':
        return Number(value) as T;
      case 'boolean':
        return (value === 'true' || value === '1') as T;
      case 'json':
        return JSON.parse(value) as T;
      case 'string':
      default:
        return value as T;
    }
  }

  /**
   * Deserialize database row to Setting object
   */
  private deserialize(row: any): Setting {
    return {
      key: row.key,
      value: row.value,
      type: row.type,
      updatedAt: new Date(row.updated_at)
    };
  }
}
