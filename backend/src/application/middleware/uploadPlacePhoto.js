import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import multer from 'multer';
import { ValidationError } from '../../domain/errors/DomainError.js';

// Limite padrão de 5 MB.
const DEFAULT_MAX_FILE_SIZE = 5 * 1024 * 1024;

// Relaciona cada tipo permitido à extensão usada no arquivo.
const ALLOWED_IMAGE_TYPES = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
]);

export function createPlacePhotoUpload({
  directory = resolve('uploads', 'places'),
  maxFileSize = DEFAULT_MAX_FILE_SIZE,
} = {}) {
  if (
    typeof directory !== 'string'
    || !directory.trim()
  ) {
    throw new TypeError(
      'O diretório de upload precisa ser válido.',
    );
  }

  if (
    !Number.isInteger(maxFileSize)
    || maxFileSize <= 0
  ) {
    throw new TypeError(
      'O tamanho máximo do upload precisa ser positivo.',
    );
  }

  // Garante que a pasta exista antes do primeiro upload.
  mkdirSync(directory, {
    recursive: true,
  });

  const storage = multer.diskStorage({
    destination(_req, _file, callback) {
      callback(null, directory);
    },

    filename(_req, file, callback) {
      const extension = ALLOWED_IMAGE_TYPES.get(
        file.mimetype,
      );

      // O nome é gerado pelo servidor para evitar repetições.
      callback(
        null,
        `${randomUUID()}${extension}`,
      );
    },
  });

  const multerMiddleware = multer({
    storage,

    limits: {
      // Aceita somente um arquivo por requisição.
      files: 1,

      // Impede arquivos maiores que o limite.
      fileSize: maxFileSize,
    },

    fileFilter(_req, file, callback) {
      if (!ALLOWED_IMAGE_TYPES.has(file.mimetype)) {
        return callback(
          new ValidationError(
            'A fotografia deve estar no formato JPEG, PNG ou WebP.',
          ),
        );
      }

      return callback(null, true);
    },
  }).single('photo');

  // Traduz erros internos do Multer para mensagens em português.
  return function uploadPlacePhoto(req, res, next) {
    multerMiddleware(req, res, (error) => {
      if (!error) {
        return next();
      }

      if (
        error instanceof multer.MulterError
        && error.code === 'LIMIT_FILE_SIZE'
      ) {
        return next(
          new ValidationError(
            'A fotografia deve ter no máximo 5 MB.',
          ),
        );
      }

      if (
        error instanceof multer.MulterError
        && error.code === 'LIMIT_FILE_COUNT'
      ) {
        return next(
          new ValidationError(
            'Envie somente uma fotografia por vez.',
          ),
        );
      }

      return next(error);
    });
  };
}