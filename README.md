# TaskLane

TaskLane é um gerenciador de tarefas com prioridades e prazos. Você pode criar, editar, concluir, reabrir e descartar tarefas, além de buscar por título e filtrar por prioridade ou estado.

## Estrutura

- **Frontend** ([`tasklane-client`](tasklane-client)) usa React, TypeScript e Vite.
- **Backend** ([`tasklane-api`](tasklane-api)) expõe uma API REST com Fastify e TypeScript.

## Pré-requisitos

- Git
- Node
- Docker e Docker Compose

## Instalação e Execução

```bash
git clone https://github.com/lucasNBS/etal-minicurso.git
cd etal-minicurso

# Rodando sem docker
cd tasklane-api
npm ci
npm run dev

cd tasklane-api
npm ci
npm run dev

# Rodando com docker
docker compose up --build
```

Frontend estará rodando em [localhost:5173](http://localhost:5173)
API estará rodando em [localhost:3000](http://localhost:3000)
