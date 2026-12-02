import type { Database } from './client.js';
import { seedRuns, tasks } from './schema.js';

export async function seedDatabase(db: Database) {
  const today = new Date();
  function dueDate(daysFromToday: number) {
    const date = new Date(today);
    date.setDate(date.getDate() + daysFromToday);
    return date.toLocaleDateString('sv-SE');
  }

  await db.transaction(async (tx) => {
    const [initialRun] = await tx.insert(seedRuns)
      .values({ name: 'initial-task' })
      .onConflictDoNothing()
      .returning();

    if (initialRun) {
      await tx.insert(tasks).values({
        name: 'Preparar apresentação do minicurso',
        description: 'Organizar os slides e os exemplos práticos de React.',
        priority: 'high',
        completed: false,
        dueDate: dueDate(3),
      });
    }

    const [additionalRun] = await tx.insert(seedRuns)
      .values({ name: 'additional-demo-tasks' })
      .onConflictDoNothing()
      .returning();

    if (additionalRun) {
      await tx.insert(tasks).values([
        {
          name: 'Reservar a sala',
          description: 'Confirmar a capacidade da sala e o horário da reserva.',
          priority: 'high',
          completed: true,
          dueDate: dueDate(-7),
        },
        { name: 'Confirmar a lista de inscritos', priority: 'medium', completed: true, dueDate: dueDate(-4) },
        { name: 'Publicar a programação', priority: 'low', completed: true, dueDate: dueDate(-2) },
        {
          name: 'Testar o projetor',
          description: 'Conectar o notebook e verificar a resolução e o áudio.',
          priority: 'high',
          completed: false,
          dueDate: dueDate(0),
        },
        {
          name: 'Revisar os exercícios práticos',
          description: 'Executar os exemplos de React e revisar as instruções para os participantes.',
          priority: 'medium',
          completed: false,
          dueDate: dueDate(1),
        },
        { name: 'Enviar lembrete aos participantes', priority: 'high', completed: false, dueDate: dueDate(2) },
        { name: 'Separar material de apoio', priority: 'low', completed: false, dueDate: dueDate(4) },
        {
          name: 'Preparar o formulário de feedback',
          description: 'Incluir perguntas sobre o ritmo do minicurso e a clareza dos exercícios.',
          priority: 'medium',
          completed: false,
          dueDate: dueDate(6),
        },
        { name: 'Compartilhar os exemplos do minicurso', priority: 'low', completed: false, dueDate: dueDate(9) },
      ]);
    }
  }, { behavior: 'immediate' });
}
