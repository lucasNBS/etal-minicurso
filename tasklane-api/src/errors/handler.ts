import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';

export class TaskNotFoundError extends Error {}

export function handleError(error: FastifyError, request: FastifyRequest, reply: FastifyReply) {
  if (error instanceof ZodError) {
    const details = error.issues.flatMap((issue) => {
      if (issue.code === 'unrecognized_keys') {
        return issue.keys.map((field) => ({ field, message: 'Campo não permitido.' }));
      }
      return [{ field: issue.path.join('.') || 'request', message: issue.message }];
    });
    return reply.code(400).send({
      error: { code: 'VALIDATION_ERROR', message: 'Os dados enviados são inválidos.', details },
    });
  }

  if (error instanceof TaskNotFoundError) {
    return reply.code(404).send({
      error: { code: 'TASK_NOT_FOUND', message: 'Tarefa não encontrada.' },
    });
  }

  if (error.statusCode && error.statusCode >= 400 && error.statusCode < 500) {
    return reply.code(400).send({
      error: { code: 'VALIDATION_ERROR', message: 'Os dados enviados são inválidos.' },
    });
  }

  const cause = error.cause ?? error;
  const sqliteCode = typeof cause === 'object' && 'errcode' in cause ? cause.errcode : undefined;
  if (sqliteCode === 1555 || sqliteCode === 2067) {
    request.log.warn({ err: error }, 'Conflito de integridade');
    return reply.code(409).send({
      error: { code: 'CONFLICT', message: 'A operação gerou um conflito de dados.' },
    });
  }

  request.log.error({ err: error }, 'Falha inesperada');
  return reply.code(500).send({
    error: { code: 'INTERNAL_ERROR', message: 'Ocorreu um erro interno.' },
  });
}
