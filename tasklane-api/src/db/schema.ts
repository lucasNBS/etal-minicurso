import { randomUUID } from 'node:crypto';
import { sql } from 'drizzle-orm';
import { check, index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const taskPriorities = ['low', 'medium', 'high'] as const;

const currentTimestamp = sql`(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`;

export const tasks = sqliteTable('tasks', {
  id: text('id').primaryKey().$defaultFn(randomUUID),
  name: text('name').notNull(),
  description: text('description'),
  priority: text('priority', { enum: taskPriorities }).notNull().default('medium'),
  completed: integer('completed', { mode: 'boolean' }).notNull().default(false),
  dueDate: text('due_date'),
  createdAt: text('created_at').notNull().default(currentTimestamp),
  updatedAt: text('updated_at').notNull().default(currentTimestamp).$onUpdateFn(() => currentTimestamp),
}, (table) => [
  check('tasks_name_length', sql`length(trim(${table.name})) > 0 and length(${table.name}) <= 200`),
  check('tasks_priority_valid', sql`${table.priority} in ('low', 'medium', 'high')`),
  index('tasks_created_at_id_idx').on(table.createdAt, table.id),
]);

export const seedRuns = sqliteTable('seed_runs', {
  name: text('name').primaryKey(),
});
