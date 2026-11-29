export type Priority = 'high' | 'medium' | 'low'

export type Task = {
  id: string
  name: string
  description: string | null
  priority: Priority
  dueDate: string | null
  completed: boolean
  createdAt: string
  updatedAt: string
}

export type TaskFilters = {
  page?: number
  limit?: number
  name?: string
  priority?: Priority
  completed?: boolean
}

export type TaskListResponse = {
  data: Task[]
  meta: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

export type TaskResponse = {
  data: Task
}

export type CreateTaskInput = Pick<Task, 'name'> &
  Partial<Pick<Task, 'description' | 'priority' | 'completed' | 'dueDate'>>

export type UpdateTaskInput = Partial<CreateTaskInput>

export type TaskErrorResponse = {
  error: {
    code: string
    message: string
    details?: { field: string; message: string }[]
  }
}

export type UpdateTaskVariables = {
  id: string
  input: UpdateTaskInput
}
