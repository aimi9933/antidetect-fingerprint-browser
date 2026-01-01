<template>
  <div id="app" class="min-h-screen bg-gray-900 text-gray-100">
    <header class="bg-gray-800 border-b border-gray-700 px-6 py-4">
      <div class="flex items-center justify-between">
        <h1 class="text-xl font-bold text-white">AntiDetect Browser</h1>
        <div class="flex items-center gap-4">
          <span class="text-sm text-gray-400">v{{ appVersion }}</span>
        </div>
      </div>
    </header>

    <main class="container mx-auto px-6 py-8">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <!-- Profiles Card -->
        <div class="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-semibold">Profiles</h2>
            <button
              @click="createProfile"
              class="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-sm"
            >
              New Profile
            </button>
          </div>
          <div v-if="loading" class="text-center py-8 text-gray-400">
            Loading...
          </div>
          <div v-else-if="profiles.length === 0" class="text-center py-8 text-gray-500">
            No profiles yet
          </div>
          <div v-else class="space-y-2">
            <div
              v-for="profile in profiles"
              :key="profile.id"
              class="flex items-center justify-between p-3 bg-gray-700 rounded"
            >
              <div>
                <div class="font-medium">{{ profile.name }}</div>
                <div class="text-xs text-gray-400">
                  {{ profile.status }}
                </div>
              </div>
              <div class="flex gap-2">
                <button
                  v-if="profile.status === 'idle'"
                  @click="startProfile(profile.id)"
                  class="px-2 py-1 bg-green-600 hover:bg-green-700 rounded text-xs"
                >
                  Start
                </button>
                <button
                  v-if="profile.status === 'running'"
                  @click="stopProfile(profile.id)"
                  class="px-2 py-1 bg-red-600 hover:bg-red-700 rounded text-xs"
                >
                  Stop
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Proxies Card -->
        <div class="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-semibold">Proxies</h2>
            <button
              @click="createProxy"
              class="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-sm"
            >
              New Proxy
            </button>
          </div>
          <div v-if="loading" class="text-center py-8 text-gray-400">
            Loading...
          </div>
          <div v-else-if="proxies.length === 0" class="text-center py-8 text-gray-500">
            No proxies yet
          </div>
          <div v-else class="space-y-2">
            <div
              v-for="proxy in proxies"
              :key="proxy.id"
              class="flex items-center justify-between p-3 bg-gray-700 rounded"
            >
              <div>
                <div class="font-medium text-sm">
                  {{ proxy.protocol }}://{{ proxy.host }}:{{ proxy.port }}
                </div>
                <div class="text-xs text-gray-400">
                  {{ proxy.isAlive ? 'Alive' : 'Unknown' }}
                </div>
              </div>
              <button
                @click="verifyProxy(proxy.id)"
                class="px-2 py-1 bg-gray-600 hover:bg-gray-500 rounded text-xs"
              >
                Verify
              </button>
            </div>
          </div>
        </div>

        <!-- Groups Card -->
        <div class="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-semibold">Groups</h2>
            <button
              @click="createGroup"
              class="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-sm"
            >
              New Group
            </button>
          </div>
          <div v-if="loading" class="text-center py-8 text-gray-400">
            Loading...
          </div>
          <div v-else-if="groups.length === 0" class="text-center py-8 text-gray-500">
            No groups yet
          </div>
          <div v-else class="space-y-2">
            <div
              v-for="group in groups"
              :key="group.id"
              class="flex items-center justify-between p-3 bg-gray-700 rounded"
            >
              <div>
                <div class="font-medium">{{ group.name }}</div>
                <div class="text-xs text-gray-400">
                  {{ group.profileCount }} profiles
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import type { Profile, Proxy, Group } from './types/index';

const appVersion = ref('0.1.0');
const loading = ref(true);
const profiles = ref<Profile[]>([]);
const proxies = ref<Proxy[]>([]);
const groups = ref<Group[]>([]);

async function loadData() {
  loading.value = true;
  try {
    const [profilesRes, proxiesRes, groupsRes, configRes] = await Promise.all([
      window.electronAPI.profiles.getAll(),
      window.electronAPI.proxies.getAll(),
      window.electronAPI.groups.getAll(),
      window.electronAPI.app.getConfig(),
    ]);

    if (profilesRes.success) {
      profiles.value = profilesRes.data || [];
    }
    if (proxiesRes.success) {
      proxies.value = proxiesRes.data || [];
    }
    if (groupsRes.success) {
      groups.value = groupsRes.data || [];
    }
    if (configRes.success) {
      appVersion.value = configRes.data.appVersion;
    }
  } catch (error) {
    console.error('Failed to load data:', error);
  } finally {
    loading.value = false;
  }
}

async function createProfile() {
  const name = prompt('Enter profile name:');
  if (!name) return;

  const result = await window.electronAPI.profiles.create({
    name,
    fingerprint: {
      userAgent: navigator.userAgent,
      screenResolution: [1920, 1080],
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      language: navigator.language,
      hardwareConcurrency: navigator.hardwareConcurrency || 4,
      deviceMemory: 8,
      platformName: navigator.platform,
      canvasFingerprint: '',
      webglRenderer: '',
      audioContext: { sampleRate: 48000, channels: 2 },
      fonts: [],
      acceptLanguage: navigator.language,
      referrerPolicy: 'strict-origin-when-cross-origin',
      cookiePolicy: 'allow',
      webrtcIPHandling: 'default',
    },
    proxy: {
      protocol: 'none',
      host: '',
      port: 0,
    },
  });

  if (result.success) {
    await loadData();
  } else {
    alert('Failed to create profile: ' + result.error);
  }
}

async function startProfile(id: string) {
  const result = await window.electronAPI.profiles.update(id, { status: 'running' });
  if (result.success) {
    await loadData();
  } else {
    alert('Failed to start profile: ' + result.error);
  }
}

async function stopProfile(id: string) {
  const result = await window.electronAPI.profiles.update(id, { status: 'idle' });
  if (result.success) {
    await loadData();
  } else {
    alert('Failed to stop profile: ' + result.error);
  }
}

async function createProxy() {
  const host = prompt('Enter proxy host:');
  if (!host) return;

  const portStr = prompt('Enter proxy port:');
  if (!portStr) return;

  const protocol = prompt('Enter protocol (http/socks5):', 'http') || 'http';

  const result = await window.electronAPI.proxies.create({
    protocol: protocol as 'http' | 'socks5',
    host,
    port: parseInt(portStr, 10),
  });

  if (result.success) {
    await loadData();
  } else {
    alert('Failed to create proxy: ' + result.error);
  }
}

async function verifyProxy(id: string) {
  const result = await window.electronAPI.proxies.verify(id);
  if (result.success) {
    alert('Proxy verification result: ' + JSON.stringify(result.data));
    await loadData();
  } else {
    alert('Failed to verify proxy: ' + result.error);
  }
}

async function createGroup() {
  const name = prompt('Enter group name:');
  if (!name) return;

  const result = await window.electronAPI.groups.create({
    name,
  });

  if (result.success) {
    await loadData();
  } else {
    alert('Failed to create group: ' + result.error);
  }
}

onMounted(() => {
  loadData();
});
</script>

<style>
#app {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell,
    'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
}
</style>
