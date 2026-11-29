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