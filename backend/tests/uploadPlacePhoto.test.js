import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import {
  mkdtemp,
  readdir,
  rm,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import express from 'express';
import { createPlacePhotoUpload } from '../src/application/middleware/uploadPlacePhoto.js';
import { ValidationError } from '../src/domain/errors/DomainError.js';

async function setup(options = {}) {
  // Cada teste recebe uma pasta temporária.
  const temporaryRoot = await mkdtemp(
    join(tmpdir(), 'rolemap-upload-'),
  );

  const uploadDirectory = join(
    temporaryRoot,
    'uploads',
    'places',
  );

  const app = express();

  const upload = createPlacePhotoUpload({
    directory: uploadDirectory,
    ...options,
  });

  app.post('/upload', upload, (req, res) => {
    res.status(200).json({
      file: req.file
        ? {
          filename: req.file.filename,
          originalname: req.file.originalname,
          mimetype: req.file.mimetype,
          size: req.file.size,
        }
        : null,
    });
  });

  // Resposta usada somente para testar os erros do upload.
  app.use((error, _req, res, _next) => {
    const status = error instanceof ValidationError
      ? 400
      : 500;

    res.status(status).json({
      error: error.message,
    });
  });

  const server = createServer(app);

  server.listen(0, '127.0.0.1');
  await once(server, 'listening');

  const { port } = server.address();

  return {
    baseUrl: `http://127.0.0.1:${port}`,
    uploadDirectory,

    async cleanup() {
      server.close();
      await once(server, 'close');

      await rm(temporaryRoot, {
        recursive: true,
        force: true,
      });
    },
  };
}

function photoForm({
  content = 'conteúdo da fotografia',
  type = 'image/jpeg',
  filename = 'foto.jpg',
} = {}) {
  const form = new FormData();

  form.append(
    'photo',
    new Blob([content], { type }),
    filename,
  );

  return form;
}

test('recebe e salva uma fotografia JPEG', async () => {
  const context = await setup();

  try {
    const response = await fetch(
      `${context.baseUrl}/upload`,
      {
        method: 'POST',
        body: photoForm(),
      },
    );

    assert.equal(response.status, 200);

    const body = await response.json();

    assert.equal(
      body.file.originalname,
      'foto.jpg',
    );

    assert.equal(
      body.file.mimetype,
      'image/jpeg',
    );

    // O nome precisa ser um UUID terminado em .jpg.
    assert.match(
      body.file.filename,
      /^[0-9a-f-]+\.jpg$/,
    );

    const savedFiles = await readdir(
      context.uploadDirectory,
    );

    assert.deepEqual(
      savedFiles,
      [body.file.filename],
    );
  } finally {
    await context.cleanup();
  }
});

test('aceita PNG e WebP', async () => {
  for (const [type, extension] of [
    ['image/png', '.png'],
    ['image/webp', '.webp'],
  ]) {
    const context = await setup();

    try {
      const response = await fetch(
        `${context.baseUrl}/upload`,
        {
          method: 'POST',
          body: photoForm({
            type,
            filename: `foto${extension}`,
          }),
        },
      );

      assert.equal(response.status, 200);

      const body = await response.json();

      assert.equal(
        body.file.filename.endsWith(extension),
        true,
      );
    } finally {
      await context.cleanup();
    }
  }
});

test('rejeita arquivo que não é uma imagem permitida', async () => {
  const context = await setup();

  try {
    const response = await fetch(
      `${context.baseUrl}/upload`,
      {
        method: 'POST',
        body: photoForm({
          type: 'application/pdf',
          filename: 'documento.pdf',
        }),
      },
    );

    assert.equal(response.status, 400);

    assert.deepEqual(
      await response.json(),
      {
        error: 'A fotografia deve estar no formato JPEG, PNG ou WebP.',
      },
    );
  } finally {
    await context.cleanup();
  }
});

test('rejeita fotografia acima do limite', async () => {
  // Usa limite pequeno para não criar um arquivo de 5 MB no teste.
  const context = await setup({
    maxFileSize: 10,
  });

  try {
    const response = await fetch(
      `${context.baseUrl}/upload`,
      {
        method: 'POST',
        body: photoForm({
          content: 'arquivo maior que dez bytes',
        }),
      },
    );

    assert.equal(response.status, 400);

    assert.deepEqual(
      await response.json(),
      {
        error: 'A fotografia deve ter no máximo 5 MB.',
      },
    );
  } finally {
    await context.cleanup();
  }
});