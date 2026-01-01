import { defineStore } from 'pinia';
import { ref } from 'vue';
import { apiService } from '../services/api';
import type { Proxy, CreateProxyDTO, UpdateProxyDTO } from '../types';

export const useProxiesStore = defineStore('proxies', () => {
  const proxies = ref<Proxy[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function fetchProxies() {
    loading.value = true;
    error.value = null;

    try {
      const response = await apiService.getProxies();
      if (response.success && response.data) {
        proxies.value = response.data;
      } else {
        error.value = response.error || 'Failed to fetch proxies';
      }
    } catch (e: any) {
      error.value = e.message || 'Failed to fetch proxies';
    } finally {
      loading.value = false;
    }
  }

  async function createProxy(dto: CreateProxyDTO) {
    loading.value = true;
    error.value = null;

    try {
      const response = await apiService.createProxy(dto);
      if (response.success && response.data) {
        proxies.value.push(response.data);
        return response.data;
      } else {
        error.value = response.error || 'Failed to create proxy';
        throw new Error(error.value);
      }
    } catch (e: any) {
      error.value = e.message || 'Failed to create proxy';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  async function deleteProxy(id: string) {
    loading.value = true;
    error.value = null;

    try {
      const response = await apiService.deleteProxy(id);
      if (response.success) {
        proxies.value = proxies.value.filter((p) => p.id !== id);
      } else {
        error.value = response.error || 'Failed to delete proxy';
        throw new Error(error.value);
      }
    } catch (e: any) {
      error.value = e.message || 'Failed to delete proxy';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  function getProxyById(id: string): Proxy | undefined {
    return proxies.value.find((p) => p.id === id);
  }

  return {
    proxies,
    loading,
    error,
    fetchProxies,
    createProxy,
    deleteProxy,
    getProxyById,
  };
});
