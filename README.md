# Rolemap

O Rolemap é uma aplicação para descobrir, avaliar e organizar lugares. O frontend usa React e Vite, e a API usa Node.js, Express e SQLite.

Se ainda não tiver o projeto na sua máquina, clone o repositório e entre na pasta:

```sh
git clone https://github.com/marcellylais/sistema-rolemap-apsoo.git
cd sistema-rolemap-apsoo
```

## Rodar a demo com Docker Compose

Use este modo para apresentar o projeto ou testar as telas com dados já cadastrados. Você precisa do Docker com o plugin Compose v2.

1. Abra um terminal na raiz do repositório e copie `.env.example` para `.env`.

   **Linux e macOS**

   ```sh
   cp .env.example .env
   ```

   **PowerShell**

   ```powershell
   Copy-Item .env.example .env
   ```

2. No `.env` da raiz, preencha `JWT_SECRET` com uma chave aleatória de desenvolvimento. Se tiver OpenSSL, você pode gerar uma com `openssl rand -hex 32`. Deixe `GOOGLE_MAPS_API_KEY` em branco se não for usar essa integração.

3. Inicie a demo usando um projeto Docker separado.

   **Linux e macOS**

   ```sh
   ROLEMAP_PORT=8081 docker compose -p rolemap-demo -f compose.yaml -f compose.demo.yaml up --build -d --wait
   ```

   **PowerShell**

   ```powershell
   $env:ROLEMAP_PORT = '8081'
   docker compose -p rolemap-demo -f compose.yaml -f compose.demo.yaml up --build -d --wait
   Remove-Item Env:ROLEMAP_PORT
   ```

4. Abra [a demo em localhost:8081](http://localhost:8081) e entre com uma das contas abaixo.

### Contas de teste da demo

| Perfil | E-mail | Senha | O que testar |
| --- | --- | --- | --- |
| Usuário | `demo@rolemap.test` | `RolemapDemo2026!` | Lugares salvos, roteiros e publicação na Comunidade |
| Administrador | `admin@rolemap.test` | `RolemapDemo2026!` | Fila de denúncias no menu **Moderação** |

A demo cria lugares fictícios no Recife, com tags, avaliações, postagens, favoritos, roteiros e denúncias pendentes. Em **Explorar**, procure **Galeria Aurora**. Na conta de usuário, abra **Roteiros** e selecione **Sábado cultural**.

Para parar a demo na raiz do projeto:

```sh
docker compose -p rolemap-demo -f compose.yaml -f compose.demo.yaml down
```

O comando preserva os volumes do SQLite e dos uploads. Ao subir a demo de novo, ela reaproveita os dados existentes.

## Rodar com Docker Compose e banco vazio

Depois de configurar o mesmo `.env` da raiz, execute:

```sh
docker compose up --build -d --wait
```

Abra [o Rolemap em localhost:8080](http://localhost:8080) e use **Criar conta** para começar. Esse ambiente tem seus próprios volumes. Use `ROLEMAP_PORT` no `.env` para trocar a porta do ambiente padrão.

O Nginx serve o frontend e encaminha `/api` e `/uploads` para o backend. A [documentação Swagger](http://localhost:8080/api-docs/) também passa pelo Nginx. Para parar os serviços, use `docker compose down`.

## Desenvolvimento sem Docker

Use Node.js 22.13+ na linha 22 ou Node.js 24+. Instale as dependências na raiz do repositório:

```sh
npm --prefix backend ci
npm --prefix frontend ci
```

### Ambiente padrão

Copie `backend/.env.example` para `backend/.env` e preencha `JWT_SECRET` com uma chave aleatória local. A API usa a porta `3000` e o SQLite em `backend/data/rolemap.sqlite` por padrão. Você pode mudar o caminho do banco com `ROLEMAP_DB_PATH`.

No primeiro terminal, a partir da raiz:

```sh
npm --prefix backend start
```

Em outro terminal, também na raiz:

```sh
npm run dev
```

Abra o endereço exibido pelo Vite, normalmente [localhost:5173](http://localhost:5173). O frontend usa `http://localhost:3000/api` por padrão. Para mudar o endereço da API, copie `frontend/.env.example` para `frontend/.env.local`, ajuste `VITE_API_URL` e reinicie o Vite.

### Demo sem Docker

No primeiro terminal, na raiz:

```sh
npm --prefix backend run demo
```

Em outro terminal, abra o frontend apontando para a API da demo.

**Linux e macOS**

```sh
VITE_API_URL=http://127.0.0.1:3001/api npm run dev -- --host 127.0.0.1 --port 5174 --strictPort
```

**PowerShell**

```powershell
$env:VITE_API_URL = 'http://127.0.0.1:3001/api'
npm run dev -- --host 127.0.0.1 --port 5174 --strictPort
```

Abra [a demo em 127.0.0.1:5174](http://127.0.0.1:5174) e use as [contas de teste](#contas-de-teste-da-demo). A base fica em `backend/data/demo/rolemap.sqlite`, e as fotos enviadas ficam em `backend/data/demo/uploads/`. Para criar apenas a base, use `npm --prefix backend run seed:demo`.

A funcionalidade **Perto de mim** precisa da permissão de localização do navegador e funciona em localhost ou HTTPS.

## Verificar o projeto

Na raiz do repositório:

```sh
npm --prefix backend test
npm --prefix frontend run lint
npm --prefix frontend run build
```

## Documentação da API

Abra o Swagger em [localhost:8080/api-docs/ com Docker](http://localhost:8080/api-docs/) ou [localhost:3000/api-docs/ sem Docker](http://localhost:3000/api-docs/).

Para testar uma rota protegida, faça login em `POST /api/users/login`, copie o token retornado e informe-o em **Authorize** no Swagger. No ambiente padrão, crie uma conta antes em `POST /api/users/register`.

A API também fornece a rota `/api/places/map` para consulta de marcadores.

## Estrutura do projeto

- `backend/src/` contém as rotas HTTP, os casos de uso, as entidades do domínio e a persistência.
- `backend/tests/` contém os testes automatizados da API.
- `frontend/src/` reúne as telas e os componentes por funcionalidade, como lugares, comunidade, autenticação e moderação.
- `compose.yaml` define os serviços e volumes. `compose.demo.yaml` acrescenta a carga dos dados da demo.
