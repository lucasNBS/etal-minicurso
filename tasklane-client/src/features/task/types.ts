import type { z } from 'zod'
import type { taskFormSchema } from './schemas/task-form'

export type TaskFormValues = z.infer<typeof taskFormSchema>
