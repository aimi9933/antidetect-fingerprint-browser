<script setup lang="ts">
import { ref, onMounted } from 'vue'

const profiles = ref<any[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

onMounted(async () => {
  try {
    const response = await window.api.getProfiles()
    if (response.success) {
      profiles.value = response.data
    } else {
      error.value = response.error
    }
  } catch (err: any) {
    error.value = err.message
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="container mx-auto p-4">
    <h1 class="text-3xl font-bold mb-6">Antidetect Browser MVP</h1>
    
    <div v-if="loading" class="text-gray-600">Loading profiles...</div>
    <div v-else-if="error" class="text-red-500">Error: {{ error }}</div>
    <div v-else>
      <div v-if="profiles.length === 0" class="text-gray-500 italic">
        No profiles found. Create your first profile to get started.
      </div>
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div v-for="profile in profiles" :key="profile.id" class="border rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
          <h2 class="text-xl font-semibold">{{ profile.name }}</h2>
          <p class="text-sm text-gray-600">Status: {{ profile.status }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
</style>
