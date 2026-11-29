import test from 'node:test';
import assert from 'node:assert/strict';
import { PlacePhotoController } from '../src/application/controllers/PlacePhotoController.js';
import {
  PermissionError,
  ValidationError,
} from '../src/domain/errors/DomainError.js';

function createResponse() {
  return {
    statusCode: null,
    body: null,
    ended: false,

    status(code) {
      this.statusCode = code;
      return this;
    },

    json(body) {
      this.body = body;
      return this;
    },

    end() {
      this.ended = true;
      return this;
    },
  };
}

function photoData(overrides = {}) {
  return {
    id: 'photo-1',
    placeId: 'place-1',
    uploaderId: 'user-1',
    filename: 'arquivo-gerado.jpg',
    originalName: 'foto-original.jpg',
    mimeType: 'image/jpeg',
    sizeBytes: 2048,
    caption: 'Entrada principal',
    createdAt: '2026-11-28T12:00:00.000Z',
    ...overrides,
  };
}

function makeController(overrides = {}) {
  const calls = [];

  const service = {
    async add(...args) {
      calls.push({
        method: 'add',
        args,
      });

      if (overrides.addError) {
        throw overrides.addError;
      }

      return Object.hasOwn(overrides, 'addResult')
        ? overrides.addResult
        : photoData();
    },

    async findByPlaceId(...args) {
      calls.push({
        method: 'findByPlaceId',
        args,
      });

      if (overrides.findError) {
        throw overrides.findError;
      }

      return Object.hasOwn(overrides, 'findResult')
        ? overrides.findResult
        : [photoData()];
    },

    async delete(...args) {
      calls.push({
        method: 'delete',
        args,
      });

      if (overrides.deleteError) {
        throw overrides.deleteError;
      }

      return Object.hasOwn(overrides, 'deleteResult')
        ? overrides.deleteResult
        : true;
    },
  };

  return {
    controller: new PlacePhotoController(service),
    calls,
  };
}

const user = {
  id: 'user-1',
  role: 'user',
};

test('adiciona fotografia e retorna 201', async () => {
  const { controller, calls } = makeController();
  const response = createResponse();

  const file = {
    filename: 'arquivo-gerado.jpg',
  };

  await controller.add({
    params: {
      placeId: 'place-1',
    },
    body: {
      caption: 'Entrada principal',
    },
    file,
    user,
  }, response);

  assert.equal(response.statusCode, 201);

  assert.equal(
    response.body.url,
    '/uploads/places/arquivo-gerado.jpg',
  );

  assert.equal(
    response.body.caption,
    'Entrada principal',
  );

  assert.deepEqual(calls[0], {
    method: 'add',
    args: [
      'place-1',
      file,
      'Entrada principal',
      user,
    ],
  });
});

test('lista fotografias do lugar', async () => {
  const { controller, calls } = makeController();
  const response = createResponse();

  await controller.findAll({
    params: {
      placeId: 'place-1',
    },
  }, response);

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.length, 1);
  assert.equal(response.body[0].id, 'photo-1');

  assert.deepEqual(calls[0], {
    method: 'findByPlaceId',
    args: ['place-1'],
  });
});

test('retorna 404 quando o lugar não existe', async () => {
  const { controller } = makeController({
    findResult: null,
  });

  const response = createResponse();

  await controller.findAll({
    params: {
      placeId: 'inexistente',
    },
  }, response);

  assert.equal(response.statusCode, 404);

  assert.deepEqual(response.body, {
    error: 'Lugar não encontrado.',
  });
});

test('remove fotografia e retorna 204', async () => {
  const { controller, calls } = makeController();
  const response = createResponse();

  await controller.delete({
    params: {
      placeId: 'place-1',
      photoId: 'photo-1',
    },
    user,
  }, response);

  assert.equal(response.statusCode, 204);
  assert.equal(response.ended, true);

  assert.deepEqual(calls[0], {
    method: 'delete',
    args: [
      'place-1',
      'photo-1',
      user,
    ],
  });
});

test('retorna 401 sem usuário autenticado', async () => {
  const { controller, calls } = makeController();
  const response = createResponse();

  await controller.add({
    params: {
      placeId: 'place-1',
    },
    body: {},
  }, response);

  assert.equal(response.statusCode, 401);

  assert.deepEqual(response.body, {
    error: 'Não autorizado.',
  });

  // O serviço não deve ser chamado.
  assert.deepEqual(calls, []);
});

test('retorna 403 quando usuário não pode excluir', async () => {
  const { controller } = makeController({
    deleteError: new PermissionError(
      'Você não pode excluir esta fotografia.',
    ),
  });

  const response = createResponse();

  await controller.delete({
    params: {
      placeId: 'place-1',
      photoId: 'photo-1',
    },
    user,
  }, response);

  assert.equal(response.statusCode, 403);

  assert.deepEqual(response.body, {
    error: 'Você não pode excluir esta fotografia.',
  });
});

test('retorna 400 para dados inválidos', async () => {
  const { controller } = makeController({
    addError: new ValidationError(
      'Selecione uma fotografia para enviar.',
    ),
  });

  const response = createResponse();

  await controller.add({
    params: {
      placeId: 'place-1',
    },
    body: {},
    user,
  }, response);

  assert.equal(response.statusCode, 400);

  assert.deepEqual(response.body, {
    error: 'Selecione uma fotografia para enviar.',
  });
});

test('esconde detalhes de erros inesperados', async () => {
  const { controller } = makeController({
    findError: new Error(
      'caminho privado do banco de dados',
    ),
  });

  const response = createResponse();

  await controller.findAll({
    params: {
      placeId: 'place-1',
    },
  }, response);

  assert.equal(response.statusCode, 500);

  assert.deepEqual(response.body, {
    error: 'Ocorreu um erro interno no servidor.',
  });
});