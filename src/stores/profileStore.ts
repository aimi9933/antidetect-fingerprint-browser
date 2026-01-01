import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useProfileStore = defineStore('profiles', () => {
  const profiles = ref<any[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function fetchProfiles() {
    loading.value = true;
    error.value = null;
    try {
      profiles.value = await window.electronAPI.profiles.getAll();
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to fetch profiles';
    } finally {
      loading.value = false;
    }
  }

  async function createProfile(data: any) {
    loading.value = true;
    error.value = null;
    try {
      await window.electronAPI.profiles.create(data);
      await fetchProfiles();
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to create profile';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  async function deleteProfile(id: string) {
    loading.value = true;
    error.value = null;
    try {
      await window.electronAPI.profiles.delete(id);
      await fetchProfiles();
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to delete profile';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  return {
    profiles,
    loading,
    error,
    fetchProfiles,
    createProfile,
    deleteProfile,
  };
});
