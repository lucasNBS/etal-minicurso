import { setTimeout as delay } from "node:timers/promises";
import cors from "@fastify/cors";
import Fastify from "fastify";
import type { Database } from "./db/client.js";
import { handleError } from "./errors/handler.js";
import { taskRoutes } from "./modules/tasks/routes.js";

export function buildApp(db: Database, corsOrigin: string) {
  const app = Fastify({ logger: true, exposeHeadRoutes: false });

  app.addHook("onRequest", async () => {
    await delay(300);
  });

  app.setErrorHandler(handleError);
  app.setNotFoundHandler((_request, reply) => {
    return reply.code(404).send({
      error: { code: "ROUTE_NOT_FOUND", message: "Rota não encontrada." },
    });
  });
  app.register(cors, {
    origin: [corsOrigin],
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type"],
  });
  app.register(taskRoutes, { db });

  return app;
}
