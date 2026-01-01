import { defineStore } from 'pinia';
import { ref } from 'vue';
import { apiService } from '../services/api';
import type { Group, CreateGroupDTO, UpdateGroupDTO } from '../types';

export const useGroupsStore = defineStore('groups', () => {
  const groups = ref<Group[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function fetchGroups() {
    loading.value = true;
    error.value = null;

    try {
      const response = await apiService.getGroups();
      if (response.success && response.data) {
        groups.value = response.data;
      } else {
        error.value = response.error || 'Failed to fetch groups';
      }
    } catch (e: any) {
      error.value = e.message || 'Failed to fetch groups';
    } finally {
      loading.value = false;
    }
  }

  async function createGroup(dto: CreateGroupDTO) {
    loading.value = true;
    error.value = null;

    try {
      const response = await apiService.createGroup(dto);
      if (response.success && response.data) {
        groups.value.push(response.data);
        return response.data;
      } else {
        error.value = response.error || 'Failed to create group';
        throw new Error(error.value);
      }
    } catch (e: any) {
      error.value = e.message || 'Failed to create group';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  async function deleteGroup(id: string) {
    loading.value = true;
    error.value = null;

    try {
      const response = await apiService.deleteGroup(id);
      if (response.success) {
        groups.value = groups.value.filter((g) => g.id !== id);
      } else {
        error.value = response.error || 'Failed to delete group';
        throw new Error(error.value);
      }
    } catch (e: any) {
      error.value = e.message || 'Failed to delete group';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  function getGroupById(id: string): Group | undefined {
    return groups.value.find((g) => g.id === id);
  }

  return {
    groups,
    loading,
    error,
    fetchGroups,
    createGroup,
    deleteGroup,
    getGroupById,
  };
});
