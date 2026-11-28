import { sql } from 'drizzle-orm';
import { boolean, check, date, index, pgEnum, pgTable, text, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';

export const taskPriority = pgEnum('task_priority', ['low', 'medium', 'high']);

export const tasks = pgTable('tasks', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 200 }).notNull(),
  description: text('description'),
  priority: taskPriority('priority').notNull().default('medium'),
  completed: boolean('completed').notNull().default(false),
  dueDate: date('due_date', { mode: 'string' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  check('tasks_name_nonblank', sql`${table.name} ~ '[^[:space:]]'`),
  index('tasks_created_at_id_idx').on(table.createdAt, table.id),
]);

export const seedRuns = pgTable('seed_runs', {
  name: text('name').primaryKey(),
});
