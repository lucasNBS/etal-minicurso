import type { z } from 'zod'
import type { taskFormSchema } from '@/features/task/schemas/task-form'

export type TaskFormValues = z.infer<typeof taskFormSchema>

export type Priority = 'high' | 'medium' | 'low'
export type StatusFilter = 'all' | 'pending' | 'completed'
