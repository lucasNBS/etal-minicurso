import { z } from 'zod'

export const taskPriorities = ['high', 'medium', 'low'] as const

export const taskFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Informe o título.')
    .refine(
      (name) => Array.from(name).length <= 100,
      'O título deve ter no máximo 100 caracteres.',
    ),
  priority: z.enum(taskPriorities),
  description: z.string(),
  dueDate: z.union([
    z.literal(''),
    z.iso
      .date({ error: 'Informe uma data válida.' })
      .refine((date) => !date.startsWith('0000-'), 'Informe um ano válido.'),
  ]),
})
