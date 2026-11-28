import type { Database } from './client.js';
import { seedRuns, tasks } from './schema.js';

export async function seedDatabase(db: Database) {
  await db.transaction(async (tx) => {
    const [run] = await tx.insert(seedRuns)
      .values({ name: 'initial-task' })
      .onConflictDoNothing()
      .returning();

    if (run) {
      await tx.insert(tasks).values({
        name: 'Preparar apresentação do minicurso',
        description: 'Organizar os slides e os exemplos práticos de React.',
      });
    }
  });
}
