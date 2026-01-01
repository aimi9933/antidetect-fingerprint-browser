<template>
  <div id="app">
    <header class="app-header">
      <div class="logo">
        <h1>AntiDetect Browser</h1>
      </div>
      <nav class="app-nav">
        <router-link to="/" class="nav-item">Profiles</router-link>
        <router-link to="/proxies" class="nav-item">Proxies</router-link>
        <router-link to="/groups" class="nav-item">Groups</router-link>
        <router-link to="/settings" class="nav-item">Settings</router-link>
      </nav>
    </header>

    <main class="app-main">
      <div class="container">
        <h2>Welcome to AntiDetect Fingerprint Browser</h2>
        <p class="description">
          This is the MVP foundation for an anti-detect fingerprint browser with multi-account isolation,
          fingerprint masking, proxy support, and automation capabilities.
        </p>

        <div class="info-cards">
          <div class="info-card">
            <h3>Features</h3>
            <ul>
              <li>Multi-account isolation</li>
              <li>Fingerprint masking</li>
              <li>Proxy support (HTTP/SOCKS5)</li>
              <li>Group management</li>
              <li>Task automation</li>
              <li>SQLite database</li>
            </ul>
          </div>

          <div class="info-card">
            <h3>Tech Stack</h3>
            <ul>
              <li>Electron + TypeScript</li>
              <li>Vue 3 + TypeScript</li>
              <li>SQLite3 database</li>
              <li>Fastify backend</li>
              <li>Pinia state management</li>
              <li>Vite build tool</li>
            </ul>
          </div>

          <div class="info-card">
            <h3>Status</h3>
            <p>Application is running in development mode</p>
            <p>Database initialized successfully</p>
            <p>IPC handlers configured</p>
          </div>
        </div>

        <div class="actions">
          <button @click="checkDatabaseConnection" class="btn btn-primary">
            Check Database Connection
          </button>
        </div>

        <div v-if="statusMessage" :class="['status-message', statusType]">
          {{ statusMessage }}
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const statusMessage = ref<string>('');
const statusType = ref<'success' | 'error' | 'info'>('info');

async function checkDatabaseConnection() {
  statusMessage.value = 'Checking database connection...';
  statusType.value = 'info';

  try {
    if (window.electronAPI) {
      const profiles = await window.electronAPI.send('profile:getAll');
      statusMessage.value = `Database connection successful! Found ${profiles.length} profiles.`;
      statusType.value = 'success';
    } else {
      statusMessage.value = 'Electron API not available. Are you running in browser mode?';
      statusType.value = 'error';
    }
  } catch (error: any) {
    statusMessage.value = `Database connection failed: ${error.message}`;
    statusType.value = 'error';
  }
}
</script>

<style scoped>
.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.logo h1 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
}

.app-nav {
  display: flex;
  gap: 1.5rem;
}

.nav-item {
  color: white;
  text-decoration: none;
  font-weight: 500;
  transition: opacity 0.2s;
}

.nav-item:hover {
  opacity: 0.8;
}

.app-main {
  padding: 2rem;
  background: #f5f7fa;
  min-height: calc(100vh - 70px);
}

.container {
  max-width: 1200px;
  margin: 0 auto;
}

h2 {
  color: #2c3e50;
  margin-bottom: 1rem;
}

.description {
  color: #5a6c7d;
  font-size: 1.1rem;
  line-height: 1.6;
  margin-bottom: 2rem;
}

.info-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.info-card {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.info-card h3 {
  color: #667eea;
  margin-top: 0;
  margin-bottom: 1rem;
}

.info-card ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.info-card li {
  padding: 0.5rem 0;
  color: #5a6c7d;
}

.info-card li::before {
  content: "✓ ";
  color: #667eea;
  font-weight: bold;
  margin-right: 0.5rem;
}

.actions {
  margin: 2rem 0;
}

.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.status-message {
  margin-top: 1rem;
  padding: 1rem;
  border-radius: 6px;
  font-weight: 500;
}

.status-message.success {
  background: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.status-message.error {
  background: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.status-message.info {
  background: #d1ecf1;
  color: #0c5460;
  border: 1px solid #bee5eb;
}
</style>
