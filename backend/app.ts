import Fastify from 'fastify';
import { getDatabase } from '../database/sqlite.js';

const fastify = Fastify({
  logger: true,
});

// Health check
fastify.get('/health', async (_request, _reply) => {
  return { status: 'ok', timestamp: new Date().toISOString() };
});

// Profile routes
fastify.get('/api/profiles', async (_request, reply) => {
  try {
    const db = await getDatabase();
    const profiles = await db.all(`
      SELECT id, name, fingerprint, proxy, user_data_dir as userDataDir,
             status, created_at as createdAt, updated_at as updatedAt
      FROM profiles
      ORDER BY created_at DESC
    `);

    return {
      success: true,
      data: profiles.map((profile: any) => ({
        ...profile,
        fingerprint: JSON.parse(profile.fingerprint),
        proxy: JSON.parse(profile.proxy),
        createdAt: new Date(profile.createdAt),
        updatedAt: new Date(profile.updatedAt),
      })),
    };
  } catch (error) {
    reply.code(500);
    return { success: false, error: 'Failed to fetch profiles' };
  }
});

fastify.get('/api/profiles/:id', async (request, reply) => {
  try {
    const { id } = request.params as { id: string };
    const db = await getDatabase();
    const profile = await db.get(
      `SELECT id, name, fingerprint, proxy, user_data_dir as userDataDir,
              status, created_at as createdAt, updated_at as updatedAt
       FROM profiles WHERE id = ?`,
      [id]
    );

    if (!profile) {
      reply.code(404);
      return { success: false, error: 'Profile not found' };
    }

    return {
      success: true,
      data: {
        ...profile,
        fingerprint: JSON.parse(profile.fingerprint),
        proxy: JSON.parse(profile.proxy),
        createdAt: new Date(profile.createdAt),
        updatedAt: new Date(profile.updatedAt),
      },
    };
  } catch (error) {
    reply.code(500);
    return { success: false, error: 'Failed to fetch profile' };
  }
});

// Proxy routes
fastify.get('/api/proxies', async (_request, reply) => {
  try {
    const db = await getDatabase();
    const proxies = await db.all(`
      SELECT id, protocol, host, port, username, password,
             verify_at as verifyAt, is_alive as isAlive,
             failure_count as failureCount, last_tested_at as lastTestedAt,
             created_at as createdAt, updated_at as updatedAt
      FROM proxies
      ORDER BY created_at DESC
    `);

    return {
      success: true,
      data: proxies.map((proxy: any) => ({
        ...proxy,
        isAlive: !!proxy.isAlive,
        verifyAt: proxy.verifyAt ? new Date(proxy.verifyAt) : undefined,
        lastTestedAt: proxy.lastTestedAt ? new Date(proxy.lastTestedAt) : undefined,
        createdAt: new Date(proxy.createdAt),
        updatedAt: new Date(proxy.updatedAt),
      })),
    };
  } catch (error) {
    reply.code(500);
    return { success: false, error: 'Failed to fetch proxies' };
  }
});

// Group routes
fastify.get('/api/groups', async (_request, reply) => {
  try {
    const db = await getDatabase();
    const groups = await db.all(`
      SELECT id, name, description, color, profile_count as profileCount,
             created_at as createdAt, updated_at as updatedAt
      FROM groups
      ORDER BY created_at DESC
    `);

    return {
      success: true,
      data: groups.map((group: any) => ({
        ...group,
        createdAt: new Date(group.createdAt),
        updatedAt: new Date(group.updatedAt),
      })),
    };
  } catch (error) {
    reply.code(500);
    return { success: false, error: 'Failed to fetch groups' };
  }
});

// Start server
const start = async () => {
  try {
    const port = parseInt(process.env.API_PORT || '3000', 10);
    const host = process.env.API_HOST || '0.0.0.0';

    await fastify.listen({ port, host });
    console.log(`Server listening on http://${host}:${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

if (import.meta.url === `file://${process.argv[1]}`) {
  start();
}

export default fastify;
