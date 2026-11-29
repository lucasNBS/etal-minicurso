# TaskLane

Com Docker e Docker Compose 2.20 ou superior, execute na raiz do repositório:

```bash
docker compose up --build
```

- Frontend em `http://localhost:5173`
- API em `http://localhost:3000`

O PostgreSQL roda na rede interna do Compose. A API aguarda o banco, aplica as migrations e executa o seed inicial. O frontend mantém o hot reload.

Use `docker compose down` na raiz para parar os serviços e preservar os dados. O ambiente conjunto usa um volume próprio. Os dados de um ambiente iniciado separadamente em `tasklane-api/` permanecem no volume desse ambiente.

Se mudar a porta da API, defina também `VITE_API_BASE_URL` com o endereço público correspondente, por exemplo `PORT=3001 VITE_API_BASE_URL=http://localhost:3001 docker compose up --build`.
