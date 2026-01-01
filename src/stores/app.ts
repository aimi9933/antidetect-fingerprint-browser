/**
 * Pinia store example
 * To be implemented in a future task
 */
import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useAppStore = defineStore('app', () => {
  const version = ref('0.1.0');
  const loading = ref(false);

  // TODO: Add more state and actions

  return {
    version,
    loading
  };
});
