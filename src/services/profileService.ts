import { Profile } from '../types/database';
import { IpcResponse } from '../types/ipc';

export const profileService = {
  async getAll(): Promise<Profile[]> {
    const response = await window.api.getProfiles();
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error(response.error || 'Failed to fetch profiles');
  },

  // Other methods will be implemented as needed
};
