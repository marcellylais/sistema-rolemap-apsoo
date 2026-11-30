# Rolemap

O repositório contém a API em `backend/` e o frontend React com Vite em `frontend/`.

## Rodar o frontend

Use Node.js 20.19+ na linha 20, 22.13+ na linha 22 ou 24+.

```sh
npm --prefix frontend ci
npm run dev
```

Abra o endereço exibido pelo Vite no terminal.

## Rodar a API local para consultar lugares

Em outro terminal, a partir da raiz, use Node.js 22.13+ na linha 22 ou 24+. Configure um `JWT_SECRET` de desenvolvimento em `backend/.env` antes de iniciar a API.

```sh
cd backend
npm ci
npm run dev
```

O frontend usa `http://localhost:3000/api` por padrão. Se a API estiver em outro endereço, copie `frontend/.env.example` para `frontend/.env.local`, ajuste `VITE_API_URL` e reinicie o Vite. A função **Perto de mim** usa a localização do navegador em localhost ou HTTPS.

Para verificar o código e gerar o build, execute `npm run lint` e `npm run build` dentro de `frontend/`.

## Rodar a demo

Com Node.js 22.13+ na linha 22 ou 24+ e as dependências dos dois projetos instaladas, execute na raiz:

```sh
npm --prefix backend run demo
```

Em outro terminal, abra o frontend da demo:

```sh
VITE_API_URL=http://127.0.0.1:3001/api npm run dev -- --host 127.0.0.1 --port 5174 --strictPort
```

Acesse [http://127.0.0.1:5174](http://127.0.0.1:5174). A base contém lugares fictícios no Recife com tags, avaliações, postagens, favoritos, roteiros e denúncias pendentes.

| Conta local | E-mail | Senha |
| --- | --- | --- |
| Visitante cadastrado | `demo@rolemap.test` | `RolemapDemo2026!` |
| Administrador | `admin@rolemap.test` | `RolemapDemo2026!` |

O comando cria a base em `backend/data/demo/rolemap.sqlite` e guarda os uploads em `backend/data/demo/uploads/`. A API da demo escuta apenas em `127.0.0.1:3001`. A base e os uploads da demo são separados do ambiente padrão. Para criar apenas a base, use `npm --prefix backend run seed:demo`. A demo reaproveita o arquivo existente para preservar as alterações feitas durante a apresentação.
