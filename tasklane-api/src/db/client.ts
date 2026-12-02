import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { drizzle } from 'drizzle-orm/sqlite-proxy';

export function connectDatabase(path: string) {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const sqlite = new DatabaseSync(path, { timeout: 5000 });
  sqlite.function('task_name_contains', { deterministic: true }, (name, search) =>
    String(name).toLowerCase().includes(String(search).toLowerCase()) ? 1 : 0,
  );

  const db = drizzle(async (query, params, method) => {
    const statement = sqlite.prepare(query);
    if (method === 'run') {
      statement.run(...params);
      return { rows: [] };
    }
    statement.setReturnArrays(true);
    if (method === 'get') {
      // The proxy expects a single row for get, despite its shared callback type.
      return { rows: statement.get(...params) as unknown as unknown[] };
    }
    return { rows: statement.all(...params) };
  });

  return { db, sqlite };
}

export type Database = ReturnType<typeof connectDatabase>['db'];
