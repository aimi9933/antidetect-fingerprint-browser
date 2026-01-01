import { defineStore } from 'pinia';
import { ref } from 'vue';
import { Profile } from '../types/database';
import { profileService } from '../services/profileService';

export const useProfileStore = defineStore('profile', () => {
  const profiles = ref<Profile[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function fetchProfiles() {
    loading.value = true;
    error.value = null;
    try {
      profiles.value = await profileService.getAll();
    } catch (err: any) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  }

  return {
    profiles,
    loading,
    error,
    fetchProfiles,
  };
});
