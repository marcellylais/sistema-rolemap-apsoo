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

## Pendências da API

- [ ] Incluir `placeIds` no JSON retornado por `POST /api/itineraries`, `GET /api/itineraries` e `GET /api/itineraries/:id`, conforme o contrato do Swagger. A ordem já é persistida, mas o campo não é serializado. A tela de Roteiros precisa dele para exibir e gerenciar as paradas após recarregar. Validar que um roteiro com duas paradas retorna os IDs na ordem salva e que um roteiro sem paradas retorna `[]`.
