export interface Group {
  id: string;
  name: string;
  description?: string;
  color?: string;
  profileCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateGroupDto {
  name: string;
  description?: string;
  color?: string;
}

export interface UpdateGroupDto {
  name?: string;
  description?: string;
  color?: string;
}

export interface ProfileGroup {
  profileId: string;
  groupId: string;
}
