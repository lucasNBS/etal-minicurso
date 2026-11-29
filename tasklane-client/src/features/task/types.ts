import type { z } from 'zod'
import type { taskFormSchema } from './schemas/task-form'

export type TaskFormValues = z.infer<typeof taskFormSchema>

export type Priority = 'high' | 'medium' | 'low'
export type StatusFilter = 'all' | 'pending' | 'completed'

export type Task = {
  id: string
  name: string
  description: string
  priority: Priority
  dueDate: string
  completed: boolean
}
