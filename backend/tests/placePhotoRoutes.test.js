import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import express from 'express';
import { createPlacePhotoRouter } from '../src/routes/placePhotoRoutes.js';

async function withServer(
  controller,
  authenticateToken,
  uploadPlacePhoto,
  runRequest,
) {
  const app = express();

  app.use(express.json());

  app.use(
    '/api/places',
    createPlacePhotoRouter(
      controller,
      authenticateToken,
      uploadPlacePhoto,
    ),
  );

  const server = createServer(app);

  server.listen(0, '127.0.0.1');
  await once(server, 'listening');

  const { port } = server.address();

  try {
    await runRequest(
      `http://127.0.0.1:${port}`,
    );
  } finally {
    server.close();
    await once(server, 'close');
  }
}

function makeController(events) {
  const controller = {};

  controller.add = function add(req, res) {
    events.push({
      step: 'controller',
      method: 'add',
      placeId: req.params.placeId,
      user: req.user,
      file: req.file,
    });

    return res.status(201).json({
      id: 'photo-1',
    });
  };

  controller.findAll = function findAll(req, res) {
    events.push({
      step: 'controller',
      method: 'findAll',
      placeId: req.params.placeId,
    });

    return res.status(200).json([]);
  };

  controller.delete = function remove(req, res) {
    events.push({
      step: 'controller',
      method: 'delete',
      placeId: req.params.placeId,
      photoId: req.params.photoId,
      user: req.user,
    });

    return res.status(204).end();
  };

  return controller;
}

function authentication(events) {
  return function authenticateToken(req, res, next) {
    events.push({
      step: 'authentication',
    });

    if (req.get('Authorization') !== 'Bearer valid') {
      return res.status(401).json({
        error: 'Não autorizado.',
      });
    }

    req.user = {
      id: 'user-1',
      role: 'user',
    };

    return next();
  };
}

function upload(events) {
  return function uploadPlacePhoto(req, _res, next) {
    events.push({
      step: 'upload',
    });

    // Simula o arquivo que será criado pelo Multer.
    req.file = {
      filename: 'arquivo-gerado.jpg',
    };

    return next();
  };
}

test('POST autentica, recebe o arquivo e chama o controller', async () => {
  const events = [];

  await withServer(
    makeController(events),
    authentication(events),
    upload(events),
    async (baseUrl) => {
      const response = await fetch(
        `${baseUrl}/api/places/place-1/photos`,
        {
          method: 'POST',
          headers: {
            Authorization: 'Bearer valid',
          },
        },
      );

      assert.equal(response.status, 201);

      assert.deepEqual(
        events.map((event) => event.step),
        [
          'authentication',
          'upload',
          'controller',
        ],
      );

      const controllerEvent = events[2];

      assert.equal(
        controllerEvent.method,
        'add',
      );

      assert.equal(
        controllerEvent.placeId,
        'place-1',
      );

      assert.equal(
        controllerEvent.file.filename,
        'arquivo-gerado.jpg',
      );

      assert.deepEqual(
        controllerEvent.user,
        {
          id: 'user-1',
          role: 'user',
        },
      );
    },
  );
});

test('GET lista fotografias sem autenticação', async () => {
  const events = [];

  await withServer(
    makeController(events),
    authentication(events),
    upload(events),
    async (baseUrl) => {
      const response = await fetch(
        `${baseUrl}/api/places/place-1/photos`,
      );

      assert.equal(response.status, 200);

      assert.deepEqual(events, [
        {
          step: 'controller',
          method: 'findAll',
          placeId: 'place-1',
        },
      ]);
    },
  );
});

test('DELETE autentica e encaminha os identificadores', async () => {
  const events = [];

  await withServer(
    makeController(events),
    authentication(events),
    upload(events),
    async (baseUrl) => {
      const response = await fetch(
        `${baseUrl}/api/places/place-1/photos/photo-1`,
        {
          method: 'DELETE',
          headers: {
            Authorization: 'Bearer valid',
          },
        },
      );

      assert.equal(response.status, 204);

      assert.deepEqual(
        events.map((event) => event.step),
        [
          'authentication',
          'controller',
        ],
      );

      assert.equal(
        events[1].placeId,
        'place-1',
      );

      assert.equal(
        events[1].photoId,
        'photo-1',
      );
    },
  );
});

test('POST não salva arquivo quando usuário não está autenticado', async () => {
  const events = [];

  await withServer(
    makeController(events),
    authentication(events),
    upload(events),
    async (baseUrl) => {
      const response = await fetch(
        `${baseUrl}/api/places/place-1/photos`,
        {
          method: 'POST',
        },
      );

      assert.equal(response.status, 401);

      assert.deepEqual(
        events.map((event) => event.step),
        ['authentication'],
      );
    },
  );
});

test('valida as dependências da rota', () => {
  const validController = {
    add() {},
    findAll() {},
    delete() {},
  };

  const middleware = (_req, _res, next) => next();

  assert.throws(
    () => createPlacePhotoRouter(
      {},
      middleware,
      middleware,
    ),
    /controller de fotografias/,
  );

  assert.throws(
    () => createPlacePhotoRouter(
      validController,
      null,
      middleware,
    ),
    /middleware de autenticação/,
  );

  assert.throws(
    () => createPlacePhotoRouter(
      validController,
      middleware,
      null,
    ),
    /middleware de upload/,
  );
});