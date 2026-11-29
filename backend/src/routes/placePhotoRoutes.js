import express from 'express';

const REQUIRED_CONTROLLER_METHODS = [
  'add',
  'findAll',
  'delete',
];

export function createPlacePhotoRouter(
  photoController,
  authenticateToken,
  uploadPlacePhoto,
) {
  // Confere se o controller possui todas as operações necessárias.
  if (
    !photoController
    || REQUIRED_CONTROLLER_METHODS.some(
      (method) => typeof photoController[method] !== 'function',
    )
  ) {
    throw new TypeError(
      'createPlacePhotoRouter precisa de um controller de fotografias.',
    );
  }

  // Upload e exclusão precisam identificar o usuário.
  if (typeof authenticateToken !== 'function') {
    throw new TypeError(
      'createPlacePhotoRouter precisa do middleware de autenticação.',
    );
  }

  // O upload precisa do middleware que recebe o arquivo.
  if (typeof uploadPlacePhoto !== 'function') {
    throw new TypeError(
      'createPlacePhotoRouter precisa do middleware de upload.',
    );
  }

  const router = express.Router();

  // Recebe uma fotografia e envia os dados ao controller.
  router.post(
    '/:placeId/photos',
    authenticateToken,
    uploadPlacePhoto,
    photoController.add.bind(photoController),
  );

  // A consulta das fotografias é pública.
  router.get(
    '/:placeId/photos',
    photoController.findAll.bind(photoController),
  );

  // A exclusão exige um usuário autenticado.
  router.delete(
    '/:placeId/photos/:photoId',
    authenticateToken,
    photoController.delete.bind(photoController),
  );

  return router;
}