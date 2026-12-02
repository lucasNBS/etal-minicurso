import { and, count, desc, eq, sql } from 'drizzle-orm';
import type { Database } from '../../db/client.js';
import { tasks } from '../../db/schema.js';
import { TaskNotFoundError } from '../../errors/handler.js';
import type { CreateTask, ListQuery, UpdateTask } from './schemas.js';

export async function listTasks(db: Database, { page, limit, name, priority, completed }: ListQuery) {
  const where = and(
    name ? sql`task_name_contains(${tasks.name}, ${name}) = 1` : undefined,
    priority === undefined ? undefined : eq(tasks.priority, priority),
    completed === undefined ? undefined : eq(tasks.completed, completed),
  );

  const offset = (page - 1) * limit;
  const totals = db.$with('totals').as(
    db.select({ total: count().as('total') }).from(tasks).where(where),
  );
  const taskPage = db.$with('task_page').as(
    db.select().from(tasks).where(where)
      .orderBy(desc(tasks.createdAt), desc(tasks.id)).limit(limit)
      .offset(Number.isSafeInteger(offset) ? offset : Number.MAX_SAFE_INTEGER),
  );
  const rows = await db.with(totals, taskPage)
    .select({
      total: totals.total,
      task: {
        id: taskPage.id,
        name: taskPage.name,
        description: taskPage.description,
        priority: taskPage.priority,
        completed: taskPage.completed,
        dueDate: taskPage.dueDate,
        createdAt: taskPage.createdAt,
        updatedAt: taskPage.updatedAt,
      },
    })
    .from(totals).leftJoin(taskPage, sql`true`)
    .orderBy(desc(taskPage.createdAt), desc(taskPage.id));

  const total = rows[0].total;
  const data = rows.flatMap(({ task }) => task ? [task] : []);
  return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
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
    .set(values)
    .where(eq(tasks.id, id)).returning();
  if (!task) throw new TaskNotFoundError();
  return task;
}

export async function deleteTask(db: Database, id: string) {
  const [task] = await db.delete(tasks).where(eq(tasks.id, id)).returning({ id: tasks.id });
  if (!task) throw new TaskNotFoundError();
}
