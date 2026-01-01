import type {
  ApiResponse,
  Profile,
  Proxy,
  Group,
  CreateProfileDTO,
  UpdateProfileDTO,
  CreateProxyDTO,
  CreateGroupDTO,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

class APIService {
  private baseURL: string;

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL;
  }

  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      return data;
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Network error',
      };
    }
  }

  async post<T>(endpoint: string, body: any): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();
      return data;
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Network error',
      };
    }
  }

  async put<T>(endpoint: string, body: any): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();
      return data;
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Network error',
      };
    }
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      return data;
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Network error',
      };
    }
  }

  async getProfiles(): Promise<ApiResponse<Profile[]>> {
    if (window.electronAPI) {
      try {
        const profiles = await window.electronAPI.send('profile:getAll');
        return {
          success: true,
          data: profiles,
        };
      } catch (error: any) {
        return {
          success: false,
          error: error.message,
        };
      }
    }
    return this.get<Profile[]>('/profiles');
  }

  async createProfile(dto: CreateProfileDTO): Promise<ApiResponse<Profile>> {
    if (window.electronAPI) {
      try {
        const profile = await window.electronAPI.send('profile:create', dto);
        return {
          success: true,
          data: profile,
        };
      } catch (error: any) {
        return {
          success: false,
          error: error.message,
        };
      }
    }
    return this.post<Profile>('/profiles', dto);
  }

  async updateProfile(id: string, dto: UpdateProfileDTO): Promise<ApiResponse<Profile>> {
    if (window.electronAPI) {
      try {
        const profile = await window.electronAPI.send('profile:update', id, dto);
        return {
          success: true,
          data: profile,
        };
      } catch (error: any) {
        return {
          success: false,
          error: error.message,
        };
      }
    }
    return this.put<Profile>(`/profiles/${id}`, dto);
  }

  async deleteProfile(id: string): Promise<ApiResponse<void>> {
    if (window.electronAPI) {
      try {
        await window.electronAPI.send('profile:delete', id);
        return {
          success: true,
        };
      } catch (error: any) {
        return {
          success: false,
          error: error.message,
        };
      }
    }
    return this.delete<void>(`/profiles/${id}`);
  }

  async getProxies(): Promise<ApiResponse<Proxy[]>> {
    if (window.electronAPI) {
      try {
        const proxies = await window.electronAPI.send('proxy:getAll');
        return {
          success: true,
          data: proxies,
        };
      } catch (error: any) {
        return {
          success: false,
          error: error.message,
        };
      }
    }
    return this.get<Proxy[]>('/proxies');
  }

  async createProxy(dto: CreateProxyDTO): Promise<ApiResponse<Proxy>> {
    if (window.electronAPI) {
      try {
        const proxy = await window.electronAPI.send('proxy:create', dto);
        return {
          success: true,
          data: proxy,
        };
      } catch (error: any) {
        return {
          success: false,
          error: error.message,
        };
      }
    }
    return this.post<Proxy>('/proxies', dto);
  }

  async deleteProxy(id: string): Promise<ApiResponse<void>> {
    if (window.electronAPI) {
      try {
        await window.electronAPI.send('proxy:delete', id);
        return {
          success: true,
        };
      } catch (error: any) {
        return {
          success: false,
          error: error.message,
        };
      }
    }
    return this.delete<void>(`/proxies/${id}`);
  }

  async getGroups(): Promise<ApiResponse<Group[]>> {
    if (window.electronAPI) {
      try {
        const groups = await window.electronAPI.send('group:getAll');
        return {
          success: true,
          data: groups,
        };
      } catch (error: any) {
        return {
          success: false,
          error: error.message,
        };
      }
    }
    return this.get<Group[]>('/groups');
  }

  async createGroup(dto: CreateGroupDTO): Promise<ApiResponse<Group>> {
    if (window.electronAPI) {
      try {
        const group = await window.electronAPI.send('group:create', dto);
        return {
          success: true,
          data: group,
        };
      } catch (error: any) {
        return {
          success: false,
          error: error.message,
        };
      }
    }
    return this.post<Group>('/groups', dto);
  }

  async deleteGroup(id: string): Promise<ApiResponse<void>> {
    if (window.electronAPI) {
      try {
        await window.electronAPI.send('group:delete', id);
        return {
          success: true,
        };
      } catch (error: any) {
        return {
          success: false,
          error: error.message,
        };
      }
    }
    return this.delete<void>(`/groups/${id}`);
  }
}

export const apiService = new APIService();
export default apiService;
