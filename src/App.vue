<template>
  <div id="app">
    <header class="app-header">
      <h1>Anti-Detect Fingerprint Browser</h1>
      <div class="status-bar">
        <span v-if="health" class="status-item">Version: {{ health.version }}</span>
        <span v-if="health" class="status-item">Status: {{ health.status }}</span>
      </div>
    </header>
    <main class="app-main">
      <div class="loading" v-if="loading">
        Loading...
      </div>
      <div class="error" v-if="error">
        {{ error }}
      </div>
      <div class="content" v-else>
        <h2>Profiles</h2>
        <div class="profile-list" v-if="profiles.length > 0">
          <div v-for="profile in profiles" :key="profile.id" class="profile-item">
            <h3>{{ profile.name }}</h3>
            <p>Status: {{ profile.status }}</p>
            <p>User Agent: {{ profile.fingerprint?.userAgent || 'Not set' }}</p>
          </div>
        </div>
        <p v-else class="empty-state">No profiles yet. Create one to get started.</p>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';

const loading = ref(true);
const error = ref<string | null>(null);
const health = ref<any>(null);
const profiles = ref<any[]>([]);

onMounted(async () => {
  try {
    // Check health
    health.value = await window.electronAPI.health();

    // Load profiles
    profiles.value = await window.electronAPI.profiles.getAll();
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Unknown error';
    console.error('Failed to initialize:', e);
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.app-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.app-header h1 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
}

.status-bar {
  display: flex;
  gap: 1rem;
}

.status-item {
  font-size: 0.875rem;
  opacity: 0.9;
}

.app-main {
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
}

.loading,
.error {
  text-align: center;
  padding: 3rem;
  font-size: 1.125rem;
}

.error {
  color: #ef4444;
}

.content h2 {
  margin-bottom: 1.5rem;
  font-size: 1.5rem;
}

.profile-list {
  display: grid;
  gap: 1rem;
}

.profile-item {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  padding: 1.25rem;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
}

.profile-item h3 {
  margin: 0 0 0.5rem 0;
  font-size: 1.125rem;
}

.profile-item p {
  margin: 0.25rem 0;
  color: #6b7280;
}

.empty-state {
  color: #9ca3af;
  text-align: center;
  padding: 3rem;
  font-style: italic;
}
</style>
