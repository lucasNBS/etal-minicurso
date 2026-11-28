# TaskLane API

Requer Docker com Docker Compose.

A partir da raiz do repositório:

```bash
cd tasklane-api
docker compose up --build
```

A API fica disponível em `http://localhost:3000`.

- `GET /tasks` lista tarefas com paginação (`page`, `limit`) e filtros combináveis (`name`, `priority`, `completed`).
- `GET /tasks/:id` consulta uma tarefa.
- `POST /tasks` cria uma tarefa.
- `PATCH /tasks/:id` atualiza os campos informados.
- `DELETE /tasks/:id` exclui uma tarefa.

Use `docker compose down` para parar e manter os dados.

**Atenção.** `docker compose down -v` apaga permanentemente todos os dados do banco local.

Para mudar a porta ou a origem CORS, defina `PORT` e `CORS_ORIGIN` no ambiente ou em `tasklane-api/.env`. Os valores padrão são `3000` e `http://localhost:5173`.
