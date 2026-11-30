# Rolemap

Aplicação para descobrir lugares, compartilhar avaliações e montar roteiros. O frontend usa React e Vite. A API usa Node.js, Express e SQLite.

## Rodar a demo

Na raiz do projeto, copie `.env.example` para `.env` e preencha `JWT_SECRET` com uma chave aleatória. Depois, com Docker Compose v2:

```sh
ROLEMAP_PORT=8081 docker compose -p rolemap-demo -f compose.yaml -f compose.demo.yaml up --build -d --wait
```

No PowerShell, execute `$env:ROLEMAP_PORT = '8081'`, rode o comando a partir de `docker compose` e depois limpe a variável com `Remove-Item Env:ROLEMAP_PORT`.

Abra [localhost:8081](http://localhost:8081). A demo já vem com lugares, avaliações, postagens e roteiros.

| Perfil | E-mail | Senha |
| --- | --- | --- |
| Usuário | `demo@rolemap.test` | `RolemapDemo2026!` |
| Administrador | `admin@rolemap.test` | `RolemapDemo2026!` |

Na conta de usuário, abra **Salvos** ou o roteiro **Sábado cultural**. Na conta de administrador, abra **Moderação**.

Para parar a demo e preservar os dados:

```sh
docker compose -p rolemap-demo -f compose.yaml -f compose.demo.yaml down
```

## Rodar com banco vazio

Com o `.env` configurado, execute na raiz:

```sh
docker compose up --build -d --wait
```

Abra [localhost:8080](http://localhost:8080) e clique em **Criar conta**. A [documentação da API](http://localhost:8080/api-docs/) está no Swagger. O banco e as fotos ficam em volumes separados dos da demo. Use `docker compose down` para parar.

## Rodar sem Docker

Use Node.js 22.13+ na linha 22 ou Node.js 24+. Na raiz:

```sh
npm --prefix backend ci
npm --prefix frontend ci
```

Copie `backend/.env.example` para `backend/.env`, preencha `JWT_SECRET` e rode em terminais separados:

```sh
npm --prefix backend start
npm run dev
```

Abra o endereço mostrado pelo Vite. A API fica na porta `3000`.

Para rodar a demo sem Docker, use `npm --prefix backend run demo` no primeiro terminal. No segundo, defina `VITE_API_URL=http://127.0.0.1:3001/api` para o Vite e execute `npm run dev -- --host 127.0.0.1 --port 5174 --strictPort`. Abra [127.0.0.1:5174](http://127.0.0.1:5174) e use as contas acima.
