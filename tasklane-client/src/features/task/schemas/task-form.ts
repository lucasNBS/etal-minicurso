import { z } from 'zod'

export const taskPriorities = ['high', 'medium', 'low'] as const

const formFields = z.object({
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

export function createTaskFormSchema(initialDueDate = '') {
  return formFields.extend({
    dueDate: formFields.shape.dueDate.refine(
      (date) =>
        date === '' ||
        date === initialDueDate ||
        date >= new Date().toLocaleDateString('sv-SE'),
      'O prazo deve ser hoje ou uma data futura.',
    ),
  })
}

export const taskFormSchema = createTaskFormSchema()
