/**
 * Profile Store
 * Pinia store for managing browser profiles
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { profileApi } from '../api/profile'
import type { Profile, ProfileStatus, ProfileFilter } from '../types'

export const useProfileStore = defineStore('profile', () => {
  // State
  const profiles = ref<Profile[]>([])
  const currentProfile = ref<Profile | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const pagination = ref({
    page: 1,
    pageSize: 20,
    total: 0
  })

  // Getters
  const runningProfiles = computed(() => 
    profiles.value.filter(p => p.status === 'running')
  )

  const idleProfiles = computed(() => 
    profiles.value.filter(p => p.status === 'idle')
  )

  const profileCount = computed(() => profiles.value.length)

  const runningCount = computed(() => runningProfiles.value.length)

  // Actions
  async function fetchProfiles(filter?: ProfileFilter) {
    loading.value = true
    error.value = null

    try {
      const response = await profileApi.list({
        page: filter?.page || pagination.value.page,
        pageSize: filter?.pageSize || pagination.value.pageSize,
        status: filter?.status,
        groupId: filter?.groupId,
        search: filter?.search
      })

      if (response.data.success && response.data.data) {
        profiles.value = response.data.data.profiles
        pagination.value = {
          page: response.data.data.page,
          pageSize: response.data.data.pageSize,
          total: response.data.data.total
        }
      }
    } catch (err) {
      error.value = (err as Error).message
      console.error('Failed to fetch profiles:', err)
    } finally {
      loading.value = false
    }
  }

  async function fetchProfile(id: string) {
    loading.value = true
    error.value = null

    try {
      const response = await profileApi.get(id)
      if (response.data.success && response.data.data) {
        currentProfile.value = response.data.data
        
        // Update in list if exists
        const index = profiles.value.findIndex(p => p.id === id)
        if (index !== -1) {
          profiles.value[index] = response.data.data
        }
      }
    } catch (err) {
      error.value = (err as Error).message
      console.error('Failed to fetch profile:', err)
    } finally {
      loading.value = false
    }
  }

  async function createProfile(data: Partial<Profile>) {
    loading.value = true
    error.value = null

    try {
      const response = await profileApi.create(data as any)
      if (response.data.success && response.data.data) {
        profiles.value.unshift(response.data.data)
        return response.data.data
      }
      throw new Error(response.data.error?.message || 'Failed to create profile')
    } catch (err) {
      error.value = (err as Error).message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function updateProfile(id: string, data: Partial<Profile>) {
    loading.value = true
    error.value = null

    try {
      const response = await profileApi.update(id, data as any)
      if (response.data.success) {
        const index = profiles.value.findIndex(p => p.id === id)
        if (index !== -1) {
          profiles.value[index] = { ...profiles.value[index], ...data }
        }
        return true
      }
      throw new Error(response.data.error?.message || 'Failed to update profile')
    } catch (err) {
      error.value = (err as Error).message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function deleteProfile(id: string) {
    loading.value = true
    error.value = null

    try {
      const response = await profileApi.delete(id)
      if (response.data.success) {
        profiles.value = profiles.value.filter(p => p.id !== id)
        if (currentProfile.value?.id === id) {
          currentProfile.value = null
        }
        return true
      }
      throw new Error(response.data.error?.message || 'Failed to delete profile')
    } catch (err) {
      error.value = (err as Error).message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function startProfile(id: string, options?: { headless?: boolean }) {
    loading.value = true
    error.value = null

    try {
      const response = await profileApi.start(id, options)
      if (response.data.success) {
        // Update profile status
        const index = profiles.value.findIndex(p => p.id === id)
        if (index !== -1) {
          profiles.value[index].status = 'running'
        }
        return response.data.data
      }
      throw new Error(response.data.error?.message || 'Failed to start profile')
    } catch (err) {
      error.value = (err as Error).message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function stopProfile(id: string) {
    loading.value = true
    error.value = null

    try {
      const response = await profileApi.stop(id)
      if (response.data.success) {
        // Update profile status
        const index = profiles.value.findIndex(p => p.id === id)
        if (index !== -1) {
          profiles.value[index].status = 'idle'
        }
        return true
      }
      throw new Error(response.data.error?.message || 'Failed to stop profile')
    } catch (err) {
      error.value = (err as Error).message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function duplicateProfile(id: string) {
    loading.value = true
    error.value = null

    try {
      const response = await profileApi.duplicate(id)
      if (response.data.success && response.data.data) {
        // Fetch the duplicated profile to get full data
        await fetchProfiles()
        return response.data.data
      }
      throw new Error(response.data.error?.message || 'Failed to duplicate profile')
    } catch (err) {
      error.value = (err as Error).message
      throw err
    } finally {
      loading.value = false
    }
  }

  function setPage(page: number) {
    pagination.value.page = page
  }

  function setPageSize(pageSize: number) {
    pagination.value.pageSize = pageSize
    pagination.value.page = 1
  }

  function clearError() {
    error.value = null
  }

  return {
    // State
    profiles,
    currentProfile,
    loading,
    error,
    pagination,
    
    // Getters
    runningProfiles,
    idleProfiles,
    profileCount,
    runningCount,
    
    // Actions
    fetchProfiles,
    fetchProfile,
    createProfile,
    updateProfile,
    deleteProfile,
    startProfile,
    stopProfile,
    duplicateProfile,
    setPage,
    setPageSize,
    clearError
  }
})
