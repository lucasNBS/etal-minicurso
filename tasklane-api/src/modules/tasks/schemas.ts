import { z } from 'zod';
import { taskPriority } from '../../db/schema.js';

const priority = z.enum(taskPriority.enumValues);
const integerQuery = z.string().regex(/^\d+$/).transform(Number);
const postgresText = z.string().refine((value) => !value.includes('\u0000') && value.isWellFormed(), {
  message: 'Informe um texto Unicode válido, sem caracteres nulos.',
});

export const listQuery = z.strictObject({
  page: integerQuery.pipe(z.int().min(1)).default(1),
  limit: integerQuery.pipe(z.int().min(1).max(100)).default(10),
  name: postgresText.pipe(z.string().trim()).optional(),
  priority: priority.optional(),
  completed: z.enum(['true', 'false']).transform((value) => value === 'true').optional(),
});

export const emptyQuery = z.strictObject({});
export const taskParams = z.object({ id: z.uuid() });

export const createBody = z.strictObject({
  name: postgresText.pipe(z.string().trim().min(1, 'O nome é obrigatório.')).refine(
    (name) => Array.from(name).length <= 200,
    'O nome deve ter no máximo 200 caracteres.',
  ),
  description: postgresText.nullable().optional(),
  priority: priority.optional(),
  completed: z.boolean().optional(),
  dueDate: z.iso.date().refine((date) => !date.startsWith('0000-'), 'Informe um ano válido.').nullable().optional(),
});

export const updateBody = createBody.partial().refine(
  (body) => Object.keys(body).length > 0,
  'Informe pelo menos um campo para atualizar.',
);

export type ListQuery = z.output<typeof listQuery>;
export type CreateTask = z.output<typeof createBody>;
export type UpdateTask = z.output<typeof updateBody>;
