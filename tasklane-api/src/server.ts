import { z } from 'zod';
import { buildApp } from './app.js';
import { connectDatabase } from './db/client.js';
import { migrateDatabase } from './db/migrate.js';
import { seedDatabase } from './db/seed.js';

async function start() {
  const config = z.object({
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    HOST: z.string().min(1).default('0.0.0.0'),
    DATABASE_PATH: z.string().min(1).default('./data/tasklane.sqlite'),
    CORS_ORIGIN: z.url().default('http://localhost:5173'),
  }).parse(process.env);

  const { db, sqlite } = connectDatabase(config.DATABASE_PATH);
  const app = buildApp(db, config.CORS_ORIGIN);
  app.addHook('onClose', async () => sqlite.close());

  try {
    await migrateDatabase(db, sqlite);
    await seedDatabase(db);
    await app.listen({ host: config.HOST, port: config.PORT });
  } catch (err) {
    app.log.error({ err }, 'Falha ao inicializar a API');
    await app.close();
    process.exitCode = 1;
    return;
  }

  async function shutdown() {
    try {
      await app.close();
    } catch (err) {
      app.log.error({ err }, 'Falha ao encerrar a API');
      process.exitCode = 1;
    }
  }

  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('Falha ao inicializar a API', err);
  process.exitCode = 1;
});
