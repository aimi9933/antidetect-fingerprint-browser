import { db } from '../../database/sqlite';
import { Profile } from '../../src/types';

export class ProfileService {
  static async getAll(): Promise<Profile[]> {
    const rows = await db.all('SELECT * FROM profiles');
    return rows.map(row => ({
      ...row,
      fingerprint: JSON.parse((row as any).fingerprint),
      proxy: JSON.parse((row as any).proxy),
    })) as Profile[];
  }

  static async create(profile: Profile): Promise<void> {
    await db.run(
      'INSERT INTO profiles (id, name, fingerprint, proxy, userDataDir, status) VALUES (?, ?, ?, ?, ?, ?)',
      [
        profile.id,
        profile.name,
        JSON.stringify(profile.fingerprint),
        JSON.stringify(profile.proxy),
        profile.userDataDir,
        profile.status,
      ]
    );
  }
}
