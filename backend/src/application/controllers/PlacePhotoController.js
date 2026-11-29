import {
  AuthenticationError,
  PermissionError,
  ValidationError,
} from '../../domain/errors/DomainError.js';

const INTERNAL_ERROR_RESPONSE = {
  error: 'Ocorreu um erro interno no servidor.',
};

const PLACE_NOT_FOUND_RESPONSE = {
  error: 'Lugar não encontrado.',
};

const PHOTO_NOT_FOUND_RESPONSE = {
  error: 'Fotografia não encontrada.',
};

function authenticatedUser(req) {
  // A identidade deve vir do token JWT.
  const user = req?.user;

  if (
    !user
    || typeof user.id !== 'string'
    || !user.id.trim()
  ) {
    return null;
  }

  return user;
}

function serializePhoto(photo) {
  // Converte a entidade para o formato enviado pela API.
  return {
    id: photo.id,
    placeId: photo.placeId,
    uploaderId: photo.uploaderId,
    originalName: photo.originalName,
    mimeType: photo.mimeType,
    sizeBytes: photo.sizeBytes,
    caption: photo.caption,
    createdAt: photo.createdAt,

    // Não expõe o caminho interno do computador.
    url: `/uploads/places/${encodeURIComponent(photo.filename)}`,
  };
}

export class PlacePhotoController {
  constructor(photoService) {
    const requiredMethods = [
      'add',
      'findByPlaceId',
      'delete',
    ];

    if (
      !photoService
      || requiredMethods.some(
        (method) => typeof photoService[method] !== 'function',
      )
    ) {
      throw new TypeError(
        'PlacePhotoController precisa de um serviço de fotografias.',
      );
    }

    this.photoService = photoService;

    // Mantém o this correto quando os métodos forem usados pelo Express.
    for (const method of ['add', 'findAll', 'delete']) {
      this[method] = this[method].bind(this);
    }
  }

  async add(req, res) {
    const user = authenticatedUser(req);

    if (!user) {
      return res.status(401).json({
        error: 'Não autorizado.',
      });
    }

    try {
      const photo = await this.photoService.add(
        req.params.placeId,
        req.file,
        req.body?.caption,
        user,
      );

      if (!photo) {
        return res
          .status(404)
          .json(PLACE_NOT_FOUND_RESPONSE);
      }

      return res
        .status(201)
        .json(serializePhoto(photo));
    } catch (error) {
      return this.#sendError(res, error);
    }
  }

  async findAll(req, res) {
    try {
      const photos = await this.photoService.findByPlaceId(
        req.params.placeId,
      );

      if (!photos) {
        return res
          .status(404)
          .json(PLACE_NOT_FOUND_RESPONSE);
      }

      return res
        .status(200)
        .json(photos.map(serializePhoto));
    } catch (error) {
      return this.#sendError(res, error);
    }
  }

  async delete(req, res) {
    const user = authenticatedUser(req);

    if (!user) {
      return res.status(401).json({
        error: 'Não autorizado.',
      });
    }

    try {
      const deleted = await this.photoService.delete(
        req.params.placeId,
        req.params.photoId,
        user,
      );

      // O serviço retorna null quando o lugar não existe.
      if (deleted === null) {
        return res
          .status(404)
          .json(PLACE_NOT_FOUND_RESPONSE);
      }

      // false representa fotografia inexistente nesse lugar.
      if (deleted === false) {
        return res
          .status(404)
          .json(PHOTO_NOT_FOUND_RESPONSE);
      }

      return res.status(204).end();
    } catch (error) {
      return this.#sendError(res, error);
    }
  }

  #sendError(res, error) {
    if (error instanceof ValidationError) {
      return res.status(400).json({
        error: error.message,
      });
    }

    if (error instanceof PermissionError) {
      return res.status(403).json({
        error: error.message,
      });
    }

    if (error instanceof AuthenticationError) {
      return res.status(401).json({
        error: error.message,
      });
    }

    // Não expõe detalhes internos para o usuário.
    return res
      .status(500)
      .json(INTERNAL_ERROR_RESPONSE);
  }
}