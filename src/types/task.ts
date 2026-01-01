/**
 * Task Types
 * Defines the structure for automation tasks
 */

// Task status enum
export enum TaskStatus {
  PENDING = 'pending',
  RUNNING = 'running',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled'
}

// Task execution result
export interface TaskResult {
  success: boolean
  output?: string
  error?: string
  duration?: number
}

// Database task entity
export interface Task {
  id: string
  name: string
  description?: string | null
  profileId?: string | null
  script?: string | null
  schedule?: string | null
  status: TaskStatus
  result?: string | null
  error?: string | null
  startedAt?: Date | string | null
  completedAt?: Date | string | null
  createdAt: Date | string
  updatedAt: Date | string
}

// Task creation input
export interface CreateTaskInput {
  name: string
  description?: string
  profileId?: string
  script?: string
  schedule?: string
}

// Task update input
export interface UpdateTaskInput {
  name?: string
  description?: string
  script?: string
  schedule?: string
  status?: TaskStatus
}

// Task execution context
export interface TaskExecutionContext {
  taskId: string
  profileId?: string
  variables?: Record<string, unknown>
  onProgress?: (progress: number, message: string) => void
  onOutput?: (output: string) => void
}

// Task with relations
export interface TaskWithProfile extends Task {
  profile?: import('./profile').Profile
}

// Task list response
export interface TaskListResponse {
  tasks: Task[]
  total: number
  page: number
  pageSize: number
}

// Task filter options
export interface TaskFilter {
  status?: TaskStatus
  profileId?: string
  page?: number
  pageSize?: number
}
