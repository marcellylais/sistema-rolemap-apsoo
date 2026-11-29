import test from 'node:test';
import assert from 'node:assert/strict';
import { openDatabase } from '../src/infrastructure/database/connection.js';
import { UserRepository } from '../src/infrastructure/repositories/UserRepository.js';
import { PlaceRepository } from '../src/infrastructure/repositories/PlaceRepository.js';
import { PlacePhotoRepository } from '../src/infrastructure/repositories/PlacePhotoRepository.js';
import { User } from '../src/domain/entities/User.js';
import { Place } from '../src/domain/entities/Place.js';
import { PlacePhoto } from '../src/domain/entities/PlacePhoto.js';

function setup() {
  // Cada teste usa um banco novo somente em memória.
  const database = openDatabase({
    databasePath: ':memory:',
  });

  const userRepository = new UserRepository(database);
  const placeRepository = new PlaceRepository(database);
  const photoRepository = new PlacePhotoRepository(database);

  // A fotografia precisa apontar para usuário e lugar existentes.
  userRepository.create(new User({
    id: 'user-1',
    name: 'Ana',
    email: 'ana@example.com',
    passwordHash: 'hash',
  }));

  placeRepository.create(new Place({
    id: 'place-1',
    title: 'Parque Municipal',
    description: 'Um parque para passeios.',
    category: 'parque',
    latitude: -20.78,
    longitude: -51.70,
    authorId: 'user-1',
  }));

  return {
    database,
    photoRepository,
    placeRepository,
  };
}

function makePhoto(overrides = {}) {
  // Cria uma fotografia válida para reutilizar nos testes.
  return new PlacePhoto({
    id: 'photo-1',
    placeId: 'place-1',
    uploaderId: 'user-1',
    filename: 'arquivo-gerado.jpg',
    originalName: 'entrada-do-parque.jpg',
    mimeType: 'image/jpeg',
    sizeBytes: 2048,
    caption: 'Entrada principal',
    createdAt: '2026-11-28T12:00:00.000Z',
    ...overrides,
  });
}

test('salva e recupera fotografia por identificador', () => {
  const { database, photoRepository } = setup();

  try {
    const photo = makePhoto();

    assert.equal(photoRepository.create(photo), photo);

    const found = photoRepository.findById('photo-1');

    assert.ok(found instanceof PlacePhoto);
    assert.equal(found.id, 'photo-1');
    assert.equal(found.placeId, 'place-1');
    assert.equal(found.uploaderId, 'user-1');
    assert.equal(found.filename, 'arquivo-gerado.jpg');
    assert.equal(found.caption, 'Entrada principal');
  } finally {
    database.close();
  }
});

test('retorna null quando a fotografia não existe', () => {
  const { database, photoRepository } = setup();

  try {
    assert.equal(
      photoRepository.findById('photo-inexistente'),
      null,
    );
  } finally {
    database.close();
  }
});

test('lista somente fotografias do lugar em ordem recente', () => {
  const { database, photoRepository } = setup();

  try {
    photoRepository.create(makePhoto({
      id: 'photo-antiga',
      filename: 'foto-antiga.jpg',
      createdAt: '2026-11-27T10:00:00.000Z',
    }));

    photoRepository.create(makePhoto({
      id: 'photo-recente',
      filename: 'foto-recente.jpg',
      createdAt: '2026-11-28T10:00:00.000Z',
    }));

    const photos = photoRepository.findByPlaceId('place-1');

    assert.deepEqual(
      photos.map((photo) => photo.id),
      ['photo-recente', 'photo-antiga'],
    );
  } finally {
    database.close();
  }
});

test('remove fotografia e informa se ela existia', () => {
  const { database, photoRepository } = setup();

  try {
    photoRepository.create(makePhoto());

    assert.equal(photoRepository.delete('photo-1'), true);
    assert.equal(photoRepository.findById('photo-1'), null);

    // Tentar excluir novamente retorna false.
    assert.equal(photoRepository.delete('photo-1'), false);
  } finally {
    database.close();
  }
});

test('excluir o lugar remove os registros de fotografias', () => {
  const {
    database,
    photoRepository,
    placeRepository,
  } = setup();

  try {
    photoRepository.create(makePhoto());

    // A chave estrangeira usa ON DELETE CASCADE.
    placeRepository.delete('place-1');

    assert.equal(photoRepository.findById('photo-1'), null);
  } finally {
    database.close();
  }
});