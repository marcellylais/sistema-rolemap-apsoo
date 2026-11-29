import test from 'node:test';
import assert from 'node:assert/strict';
import {
  access,
  mkdtemp,
  rm,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { LocalPhotoStorage } from '../src/infrastructure/storage/LocalPhotoStorage.js';
import { ValidationError } from '../src/domain/errors/DomainError.js';

async function setup() {
  // Cria uma pasta temporária exclusiva para cada teste.
  const temporaryRoot = await mkdtemp(
    join(tmpdir(), 'rolemap-photo-'),
  );

  const directory = join(
    temporaryRoot,
    'uploads',
    'places',
  );

  const storage = new LocalPhotoStorage({
    directory,
  });

  return {
    storage,
    directory,

    // Apaga somente a pasta temporária criada pelo teste.
    async cleanup() {
      await rm(temporaryRoot, {
        recursive: true,
        force: true,
      });
    },
  };
}

test('cria o diretório de fotografias', async () => {
  const {
    storage,
    directory,
    cleanup,
  } = await setup();

  try {
    const result = await storage.ensureDirectory();

    assert.equal(result, directory);

    // access não lança erro quando a pasta existe.
    await access(directory);
  } finally {
    await cleanup();
  }
});

test('monta o caminho completo de uma fotografia', async () => {
  const {
    storage,
    directory,
    cleanup,
  } = await setup();

  try {
    assert.equal(
      storage.pathFor('foto.jpg'),
      join(directory, 'foto.jpg'),
    );
  } finally {
    await cleanup();
  }
});

test('remove um arquivo existente', async () => {
  const {
    storage,
    cleanup,
  } = await setup();

  try {
    await storage.ensureDirectory();

    const filePath = storage.pathFor(
      'foto.jpg',
    );

    // Cria um arquivo pequeno somente para o teste.
    await writeFile(filePath, 'conteúdo da foto');

    assert.equal(
      await storage.remove('foto.jpg'),
      true,
    );

    await assert.rejects(
      access(filePath),
      { code: 'ENOENT' },
    );
  } finally {
    await cleanup();
  }
});

test('retorna false quando o arquivo não existe', async () => {
  const {
    storage,
    cleanup,
  } = await setup();

  try {
    await storage.ensureDirectory();

    assert.equal(
      await storage.remove('inexistente.jpg'),
      false,
    );
  } finally {
    await cleanup();
  }
});

test('rejeita nome que tenta sair da pasta de fotografias', async () => {
  const {
    storage,
    cleanup,
  } = await setup();

  try {
    assert.throws(
      () => storage.pathFor('../arquivo-secreto.txt'),
      ValidationError,
    );

    assert.throws(
      () => storage.pathFor(''),
      ValidationError,
    );
  } finally {
    await cleanup();
  }
});