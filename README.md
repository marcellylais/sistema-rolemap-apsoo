# Rolemap

O Rolemap é uma aplicação para descobrir, avaliar e organizar lugares. O repositório contém a API em `backend/` e o frontend React com Vite em `frontend/`.

## Pré-requisitos

- Git
- Node.js 22.13 ou superior
- npm

## Clonar o projeto

```sh
git clone https://github.com/marcellylais/sistema-rolemap-apsoo.git
cd sistema-rolemap-apsoo
```

## Configurar e executar o backend

Entre na pasta do backend:

```sh
cd backend
```

Instale as dependências:

```sh
npm ci
```

Crie o arquivo `.env` a partir do modelo.

No PowerShell:

```powershell
Copy-Item .env.example .env
```

No Linux ou macOS:

```sh
cp .env.example .env
```

Configure o arquivo `backend/.env`:

```env
JWT_SECRET=chave-secreta-local-para-desenvolvimento
PORT=3000
GOOGLE_MAPS_API_KEY=
ROLEMAP_DB_PATH=./data/rolemap.sqlite
```

Inicie a API:

```sh
npm start
```

A API estará disponível em:

- API: http://localhost:3000/api
- Swagger: http://localhost:3000/api-docs

> Não envie o arquivo `.env` ao GitHub. Ele contém configurações locais e pode conter dados secretos.

## Executar os testes do backend

Dentro da pasta `backend`, execute:

```sh
npm test
```

Todos os testes devem passar antes de enviar alterações ou realizar uma integração entre branches.

## Configurar e executar o frontend

Em outro terminal, partindo da raiz do projeto:

```sh
cd frontend
npm ci
npm run dev
```

Abra no navegador o endereço exibido pelo Vite.

O frontend usa `http://localhost:3000/api` por padrão. Se a API estiver em outro endereço, copie `frontend/.env.example` para `frontend/.env.local`, altere `VITE_API_URL` e reinicie o Vite.

A função **Perto de mim** precisa da permissão de localização do navegador e funciona em `localhost` ou HTTPS.

## Verificar o frontend

Dentro da pasta `frontend`, execute:

```sh
npm run lint
npm run build
```

## Principais funcionalidades

- Cadastro e autenticação de usuários
- Cadastro e consulta de lugares
- Busca por nome, categoria e proximidade
- Avaliações com notas e comentários
- Cálculo da média das avaliações
- Criação de roteiros com lugares ordenados
- Favoritos
- Postagens e feed
- Fotografias associadas aos lugares
- Organização de lugares por tags
- Consulta otimizada de marcadores para o mapa

## Persistência

O projeto utiliza SQLite.

O caminho do banco de dados pode ser configurado pela variável `ROLEMAP_DB_PATH`. As tabelas necessárias são inicializadas automaticamente quando o backend é iniciado.

O caminho padrão para desenvolvimento é:

```text
./data/rolemap.sqlite
```

## Documentação da API

A documentação interativa da API é disponibilizada pelo Swagger:

```text
http://localhost:3000/api-docs
```

No Swagger é possível cadastrar usuários, realizar login, autorizar requisições e testar as rotas da aplicação.

Para utilizar rotas protegidas:

1. Cadastre um usuário em `POST /api/users/register`.
2. Faça login em `POST /api/users/login`.
3. Copie o token retornado.
4. Clique em **Authorize** no topo do Swagger.
5. Informe o token solicitado.
6. Execute as rotas protegidas.

## Estrutura do projeto

```text
sistema-rolemap-apsoo/
├── backend/
│   ├── src/
│   │   ├── application/
│   │   ├── domain/
│   │   ├── infrastructure/
│   │   └── routes/
│   └── tests/
├── frontend/
│   └── src/
└── README.md
```

O backend está organizado em camadas para separar as regras de negócio, os casos de uso, a persistência e as rotas HTTP.

## Rodar com Docker Compose

Na raiz do projeto, copie `.env.example` para `.env` e preencha `JWT_SECRET` com uma chave aleatória. Você pode gerar uma com `openssl rand -hex 32`. A chave do Google Maps é opcional.

```sh
docker compose up --build -d
```

Abra [o Rolemap](http://localhost:8080) ou [a documentação Swagger](http://localhost:8080/api-docs/). O Nginx serve o frontend e encaminha `/api` e `/uploads` para o backend. O SQLite e os uploads ficam em volumes Docker. `docker compose down` para os serviços e preserva esses dados. `ROLEMAP_PORT` permite trocar a porta publicada.

Para rodar com os dados da demo em volumes separados, use outro nome de projeto e uma porta diferente:

```sh
ROLEMAP_PORT=8081 docker compose -p rolemap-demo -f compose.yaml -f compose.demo.yaml up --build -d
```

No PowerShell, defina `$env:ROLEMAP_PORT = '8081'` antes de executar `docker compose`.

Abra [a demo](http://localhost:8081) e use as contas da seção abaixo. Para parar essa instância, execute `docker compose -p rolemap-demo -f compose.yaml -f compose.demo.yaml down`.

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
