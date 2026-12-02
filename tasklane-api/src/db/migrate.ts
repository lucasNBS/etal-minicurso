import type { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { migrate } from 'drizzle-orm/sqlite-proxy/migrator';
import type { Database } from './client.js';

export async function migrateDatabase(db: Database, sqlite: DatabaseSync) {
  sqlite.exec('BEGIN IMMEDIATE');
  try {
    await migrate(db, async (queries) => {
      for (const query of queries) sqlite.exec(query);
    }, {
      migrationsFolder: fileURLToPath(new URL('../../drizzle/', import.meta.url)),
    });
    sqlite.exec('COMMIT');
  } catch (err) {
    sqlite.exec('ROLLBACK');
    throw err;
  }
}
