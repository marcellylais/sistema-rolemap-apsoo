# Rolemap

Aplicação para descobrir lugares, compartilhar avaliações e montar roteiros. O frontend usa React e Vite. A API usa Node.js, Express e SQLite.

## Rodar a demo

Com o Docker rodando, abra um terminal na raiz do projeto e execute:

```sh
docker compose up --build -d --wait
```

Abra [localhost:8080](http://localhost:8080). O Compose sobe o frontend e a API, cria o banco da demo e gera a chave da sessão automaticamente. A demo já vem com lugares, avaliações, postagens e roteiros.

| Perfil | E-mail | Senha |
| --- | --- | --- |
| Usuário | `demo@rolemap.test` | `RolemapDemo2026!` |
| Administrador | `admin@rolemap.test` | `RolemapDemo2026!` |

Na conta de usuário, abra **Salvos** ou o roteiro **Sábado cultural**. Na conta de administrador, abra **Moderação**.

Para parar a demo e preservar os dados:

```sh
docker compose down
```

## Rodar com banco vazio

Para começar com banco vazio, use um projeto Docker separado. No Linux ou macOS:

```sh
ROLEMAP_DEMO=0 ROLEMAP_PORT=8082 docker compose -p rolemap-vazio up --build -d --wait
```

No PowerShell, use um terminal separado e defina `$env:ROLEMAP_DEMO = '0'` e `$env:ROLEMAP_PORT = '8082'` antes de rodar o trecho a partir de `docker compose`.

Abra [localhost:8082](http://localhost:8082) e clique em **Criar conta**. Use `docker compose -p rolemap-vazio down` para parar.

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
