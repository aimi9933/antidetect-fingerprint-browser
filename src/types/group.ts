/**
 * Group-related type definitions
 */

export interface Group {
  id: string;
  name: string;
  description?: string;
  color?: string;
  profileCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateGroupDTO {
  name: string;
  description?: string;
  color?: string;
}

export interface UpdateGroupDTO {
  name?: string;
  description?: string;
  color?: string;
}

export interface ProfileGroup {
  profileId: string;
  groupId: string;
  createdAt: Date;
}
