<script setup lang="ts">
import { onMounted, ref } from 'vue'

const message = ref('Loading...')

onMounted(async () => {
  const config = await window.ipcRenderer.invoke('get-config')
  message.value = `App is running in ${config.isDev ? 'development' : 'production'} mode.`
})
</script>

<template>
  <div class="container">
    <h1>Antidetect Fingerprint Browser MVP</h1>
    <p>{{ message }}</p>
  </div>
</template>

<style scoped>
.container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
  font-family: sans-serif;
}
</style>
