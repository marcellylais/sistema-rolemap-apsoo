import test from 'node:test';
import assert from 'node:assert/strict';
import { PlacePhotoService } from '../src/application/services/PlacePhotoService.js';
import { PlacePhoto } from '../src/domain/entities/PlacePhoto.js';
import {
  PermissionError,
  ValidationError,
} from '../src/domain/errors/DomainError.js';

function setup() {
  const photos = new Map();
  const removedFiles = [];

  // Repositório falso usado somente pelos testes.
  const photoRepository = {
    create(photo) {
      photos.set(photo.id, photo);
      return photo;
    },

    findById(id) {
      return photos.get(id) ?? null;
    },

    findByPlaceId(placeId) {
      return [...photos.values()]
        .filter((photo) => photo.placeId === placeId);
    },

    delete(id) {
      return photos.delete(id);
    },
  };

  const places = new Map([
    ['place-1', {
      id: 'place-1',
      authorId: 'author-1',
    }],
  ]);

  const placeRepository = {
    findById(id) {
      return places.get(id) ?? null;
    },
  };

  const fileStorage = {
    async remove(filename) {
      removedFiles.push(filename);
    },
  };

  return {
    service: new PlacePhotoService(
      photoRepository,
      placeRepository,
      fileStorage,
    ),
    photos,
    places,
    removedFiles,
  };
}

function imageFile(overrides = {}) {
  // Simula o objeto criado pelo Multer.
  return {
    filename: 'arquivo-gerado.jpg',
    originalname: 'entrada-do-parque.jpg',
    mimetype: 'image/jpeg',
    size: 2048,
    ...overrides,
  };
}

function makePhoto(overrides = {}) {
  return new PlacePhoto({
    id: 'photo-1',
    placeId: 'place-1',
    uploaderId: 'user-1',
    filename: 'arquivo-gerado.jpg',
    originalName: 'entrada-do-parque.jpg',
    mimeType: 'image/jpeg',
    sizeBytes: 2048,
    caption: '',
    ...overrides,
  });
}

test('adiciona fotografia a um lugar existente', async () => {
  const { service } = setup();

  const photo = await service.add(
    'place-1',
    imageFile(),
    'Entrada principal',
    { id: 'user-1', role: 'user' },
  );

  assert.ok(photo instanceof PlacePhoto);
  assert.equal(photo.placeId, 'place-1');
  assert.equal(photo.uploaderId, 'user-1');
  assert.equal(photo.caption, 'Entrada principal');
  assert.equal(photo.filename, 'arquivo-gerado.jpg');
});

test('rejeita envio sem usuário ou sem arquivo', async () => {
  const { service } = setup();

  await assert.rejects(
    service.add('place-1', imageFile(), '', null),
    ValidationError,
  );

  await assert.rejects(
    service.add(
      'place-1',
      null,
      '',
      { id: 'user-1', role: 'user' },
    ),
    ValidationError,
  );
});

test('remove arquivo quando o lugar não existe', async () => {
  const { service, removedFiles } = setup();

  const result = await service.add(
    'lugar-inexistente',
    imageFile(),
    '',
    { id: 'user-1', role: 'user' },
  );

  assert.equal(result, null);
  assert.deepEqual(
    removedFiles,
    ['arquivo-gerado.jpg'],
  );
});

test('lista fotografias somente de um lugar existente', async () => {
  const { service, photos } = setup();

  photos.set('photo-1', makePhoto());

  assert.deepEqual(
    service.findByPlaceId('place-1').map((photo) => photo.id),
    ['photo-1'],
  );

  assert.equal(
    service.findByPlaceId('lugar-inexistente'),
    null,
  );
});

test('uploader consegue excluir a própria fotografia', async () => {
  const { service, photos, removedFiles } = setup();

  photos.set('photo-1', makePhoto());

  const deleted = await service.delete(
    'place-1',
    'photo-1',
    { id: 'user-1', role: 'user' },
  );

  assert.equal(deleted, true);
  assert.equal(photos.has('photo-1'), false);
  assert.deepEqual(
    removedFiles,
    ['arquivo-gerado.jpg'],
  );
});

test('autor do lugar e administrador podem excluir fotografia', async () => {
  for (const user of [
    { id: 'author-1', role: 'user' },
    { id: 'admin-1', role: 'admin' },
  ]) {
    const { service, photos } = setup();

    photos.set('photo-1', makePhoto());

    assert.equal(
      await service.delete(
        'place-1',
        'photo-1',
        user,
      ),
      true,
    );
  }
});

test('outro usuário não pode excluir fotografia', async () => {
  const { service, photos } = setup();

  photos.set('photo-1', makePhoto());

  await assert.rejects(
    service.delete(
      'place-1',
      'photo-1',
      { id: 'other-user', role: 'user' },
    ),
    PermissionError,
  );

  // A fotografia continua salva após a recusa.
  assert.equal(photos.has('photo-1'), true);
});

test('valida identificadores obrigatórios', async () => {
  const { service } = setup();

  assert.throws(
    () => service.findByPlaceId(''),
    ValidationError,
  );

  await assert.rejects(
    service.delete(
      'place-1',
      '',
      { id: 'user-1', role: 'user' },
    ),
    ValidationError,
  );
});