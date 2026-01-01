/**
 * Group Types
 * Defines the structure for profile groups
 */

// Database group entity
export interface Group {
  id: string
  name: string
  description?: string | null
  color?: string | null
  profileCount: number
  createdAt: Date | string
  updatedAt: Date | string
}

// Group creation input
export interface CreateGroupInput {
  name: string
  description?: string
  color?: string
}

// Group update input
export interface UpdateGroupInput {
  name?: string
  description?: string
  color?: string
}

// Group with profiles
export interface GroupWithProfiles extends Group {
  profiles: import('./profile').Profile[]
}

// Group list response
export interface GroupListResponse {
  groups: Group[]
  total: number
}

// Profile-Group junction
export interface ProfileGroup {
  profileId: string
  groupId: string
}

// Add profile to group input
export interface AddProfileToGroupInput {
  profileId: string
  groupId: string
}

// Remove profile from group input
export interface RemoveProfileFromGroupInput {
  profileId: string
  groupId: string
}
