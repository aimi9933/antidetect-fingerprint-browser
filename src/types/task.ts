/**
 * Task-related type definitions
 */

export type TaskType = 'automation' | 'scraping' | 'monitoring' | 'custom';
export type TaskStatus = 'pending' | 'running' | 'completed' | 'failed';

export interface Task {
  id: string;
  type: TaskType;
  profileId: string;
  status: TaskStatus;
  config?: Record<string, any>;
  result?: Record<string, any>;
  error?: string;
  startedAt?: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTaskDTO {
  type: TaskType;
  profileId: string;
  config?: Record<string, any>;
}

export interface UpdateTaskDTO {
  status?: TaskStatus;
  result?: Record<string, any>;
  error?: string;
  startedAt?: Date;
  completedAt?: Date;
}
