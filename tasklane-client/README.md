# TaskLane Client

Requer Docker e Docker Compose. A partir da raiz do repositório, execute:

```bash
cd tasklane-client
docker compose up --build
```

Abra `http://localhost:5173`. Para interromper, execute `docker compose down` em `tasklane-client`.

Com o serviço em execução, rode as verificações em outro terminal no mesmo diretório:

```bash
docker compose exec frontend npm run build
docker compose exec frontend npm run typecheck
docker compose exec frontend npm run test
docker compose exec frontend npm run lint
docker compose exec frontend npm run format:check
```

Para aplicar a formatação do Prettier, execute `docker compose exec frontend npm run format`.

O cliente HTTP usa `http://localhost:3000` por padrão. Para alterar o endereço, defina `VITE_API_BASE_URL` no ambiente ou em `tasklane-client/.env`, usando `.env.example` como referência, e execute `docker compose up -d`. A URL precisa ser acessível pelo navegador. A página inicial funciona com a API desligada.

O projeto também pode rodar localmente com Node.js 26 LTS e npm. Em `tasklane-client`, execute `npm ci` e `npm run dev`.
