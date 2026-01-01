import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { apiService } from '../services/api';
import type { Profile, CreateProfileDTO, UpdateProfileDTO } from '../types';

export const useProfilesStore = defineStore('profiles', () => {
  const profiles = ref<Profile[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const activeProfiles = computed(() => profiles.value.filter((p) => p.status === 'running'));
  const idleProfiles = computed(() => profiles.value.filter((p) => p.status === 'idle'));
  const stoppedProfiles = computed(() => profiles.value.filter((p) => p.status === 'stopped'));

  async function fetchProfiles() {
    loading.value = true;
    error.value = null;

    try {
      const response = await apiService.getProfiles();
      if (response.success && response.data) {
        profiles.value = response.data;
      } else {
        error.value = response.error || 'Failed to fetch profiles';
      }
    } catch (e: any) {
      error.value = e.message || 'Failed to fetch profiles';
    } finally {
      loading.value = false;
    }
  }

  async function createProfile(dto: CreateProfileDTO) {
    loading.value = true;
    error.value = null;

    try {
      const response = await apiService.createProfile(dto);
      if (response.success && response.data) {
        profiles.value.push(response.data);
        return response.data;
      } else {
        error.value = response.error || 'Failed to create profile';
        throw new Error(error.value);
      }
    } catch (e: any) {
      error.value = e.message || 'Failed to create profile';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  async function updateProfile(id: string, dto: UpdateProfileDTO) {
    loading.value = true;
    error.value = null;

    try {
      const response = await apiService.updateProfile(id, dto);
      if (response.success && response.data) {
        const index = profiles.value.findIndex((p) => p.id === id);
        if (index !== -1) {
          profiles.value[index] = response.data;
        }
        return response.data;
      } else {
        error.value = response.error || 'Failed to update profile';
        throw new Error(error.value);
      }
    } catch (e: any) {
      error.value = e.message || 'Failed to update profile';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  async function deleteProfile(id: string) {
    loading.value = true;
    error.value = null;

    try {
      const response = await apiService.deleteProfile(id);
      if (response.success) {
        profiles.value = profiles.value.filter((p) => p.id !== id);
      } else {
        error.value = response.error || 'Failed to delete profile';
        throw new Error(error.value);
      }
    } catch (e: any) {
      error.value = e.message || 'Failed to delete profile';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  function getProfileById(id: string): Profile | undefined {
    return profiles.value.find((p) => p.id === id);
  }

  return {
    profiles,
    loading,
    error,
    activeProfiles,
    idleProfiles,
    stoppedProfiles,
    fetchProfiles,
    createProfile,
    updateProfile,
    deleteProfile,
    getProfileById,
  };
});
