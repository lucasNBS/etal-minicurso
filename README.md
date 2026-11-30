# TaskLane

TaskLane é um gerenciador de tarefas com prioridades e prazos. Você pode criar, editar, concluir, reabrir e descartar tarefas, além de buscar por título e filtrar por prioridade ou estado.

## Estrutura

- **Frontend** ([`tasklane-client`](tasklane-client)) usa React, TypeScript e Vite.
- **Backend** ([`tasklane-api`](tasklane-api)) expõe uma API REST com Fastify e TypeScript. As tarefas são armazenadas no PostgreSQL com Drizzle ORM.

## Como rodar localmente

Com Docker e Docker Compose 2.20 ou superior, execute na raiz do repositório.

```bash
docker compose up --build
```

- Frontend em [localhost:5173](http://localhost:5173)
- API em [localhost:3000](http://localhost:3000)

O Compose sobe o PostgreSQL, a API aplica as migrações e carrega os dados iniciais, e o Nginx serve o build de produção do frontend. Use `docker compose down` para parar os serviços e preservar os dados.

Se mudar a porta da API, defina também o endereço que o navegador usará ao compilar o frontend.
