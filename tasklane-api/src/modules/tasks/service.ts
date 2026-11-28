import { and, desc, eq, ilike, sql } from 'drizzle-orm';
import type { Database } from '../../db/client.js';
import { tasks } from '../../db/schema.js';
import { TaskNotFoundError } from '../../errors/handler.js';
import type { CreateTask, ListQuery, UpdateTask } from './schemas.js';

export async function listTasks(db: Database, { page, limit, name, priority, completed }: ListQuery) {
  const where = and(
    name ? ilike(tasks.name, `%${name.replace(/[\\%_]/g, '\\$&')}%`) : undefined,
    priority === undefined ? undefined : eq(tasks.priority, priority),
    completed === undefined ? undefined : eq(tasks.completed, completed),
  );

  return db.transaction(async (tx) => {
    const total = await tx.$count(tasks, where);
    const offset = (page - 1) * limit;
    const data = offset >= total ? [] : await tx.select().from(tasks).where(where)
      .orderBy(desc(tasks.createdAt), desc(tasks.id)).limit(limit).offset(offset);

    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }, { isolationLevel: 'repeatable read', accessMode: 'read only' });
}

export async function getTask(db: Database, id: string) {
  const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
  if (!task) throw new TaskNotFoundError();
  return task;
}

export async function createTask(db: Database, values: CreateTask) {
  const [task] = await db.insert(tasks).values(values).returning();
  return task;
}

export async function updateTask(db: Database, id: string, values: UpdateTask) {
  const [task] = await db.update(tasks)
    .set({ ...values, updatedAt: sql`clock_timestamp()` })
    .where(eq(tasks.id, id)).returning();
  if (!task) throw new TaskNotFoundError();
  return task;
}

export async function deleteTask(db: Database, id: string) {
  const [task] = await db.delete(tasks).where(eq(tasks.id, id)).returning({ id: tasks.id });
  if (!task) throw new TaskNotFoundError();
}
