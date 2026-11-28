import type { FastifyInstance } from 'fastify';
import type { Database } from '../../db/client.js';
import { createBody, emptyQuery, listQuery, taskParams, updateBody } from './schemas.js';
import { createTask, deleteTask, getTask, listTasks, updateTask } from './service.js';

export async function taskRoutes(app: FastifyInstance, { db }: { db: Database }) {
  app.get('/tasks', async (request) => listTasks(db, listQuery.parse(request.query)));

  app.get('/tasks/:id', async (request) => {
    const { id } = taskParams.parse(request.params);
    emptyQuery.parse(request.query);
    return { data: await getTask(db, id) };
  });

  app.post('/tasks', async (request, reply) => {
    emptyQuery.parse(request.query);
    const data = await createTask(db, createBody.parse(request.body));
    return reply.code(201).send({ data });
  });

  app.patch('/tasks/:id', async (request) => {
    const { id } = taskParams.parse(request.params);
    emptyQuery.parse(request.query);
    return { data: await updateTask(db, id, updateBody.parse(request.body)) };
  });

  app.delete('/tasks/:id', async (request, reply) => {
    const { id } = taskParams.parse(request.params);
    emptyQuery.parse(request.query);
    await deleteTask(db, id);
    return reply.code(204).send();
  });
}
