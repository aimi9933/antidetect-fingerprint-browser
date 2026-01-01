<template>
  <div id="app" class="min-h-screen bg-gray-900 text-white">
    <div class="container mx-auto px-4 py-8">
      <header class="mb-8">
        <h1 class="text-3xl font-bold mb-2">AntiDetect Browser</h1>
        <p class="text-gray-400">MVP v{{ version }}</p>
      </header>

      <main class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <!-- Profiles Section -->
        <section class="bg-gray-800 rounded-lg p-6">
          <h2 class="text-xl font-semibold mb-4">Profiles</h2>
          <p class="text-gray-400 mb-4">Manage browser profiles</p>
          <div class="text-center py-8 text-gray-500">
            Coming soon...
          </div>
        </section>

        <!-- Proxies Section -->
        <section class="bg-gray-800 rounded-lg p-6">
          <h2 class="text-xl font-semibold mb-4">Proxies</h2>
          <p class="text-gray-400 mb-4">Configure proxy settings</p>
          <div class="text-center py-8 text-gray-500">
            Coming soon...
          </div>
        </section>

        <!-- Groups Section -->
        <section class="bg-gray-800 rounded-lg p-6">
          <h2 class="text-xl font-semibold mb-4">Groups</h2>
          <p class="text-gray-400 mb-4">Organize profiles into groups</p>
          <div class="text-center py-8 text-gray-500">
            Coming soon...
          </div>
        </section>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';

const version = ref('0.1.0');

onMounted(async () => {
  if (window.electronAPI) {
    version.value = await window.electronAPI.app.getVersion();
    console.log('App version:', version.value);
  }
});
</script>

<style scoped>
#app {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
}
</style>
