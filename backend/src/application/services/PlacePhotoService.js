import { randomUUID } from 'node:crypto';
import { PlacePhoto } from '../../domain/entities/PlacePhoto.js';
import { ValidationError } from '../../domain/errors/DomainError.js';

function authenticatedPrincipal(user) {
  // As operações de envio e exclusão exigem autenticação.
  if (!user || typeof user.id !== 'string' || !user.id.trim()) {
    throw new ValidationError('É necessário estar autenticado.');
  }

  return {
    id: user.id.trim(),
    isAdmin: user.isAdmin === true || user.role === 'admin',
    role: user.role,
  };
}

function requireId(value, message) {
  // Evita consultas ao banco com identificadores vazios.
  if (typeof value !== 'string' || !value.trim()) {
    throw new ValidationError(message);
  }

  return value.trim();
}

export class PlacePhotoService {
  constructor(photoRepository, placeRepository, fileStorage) {
    // Repositório que salva os metadados das fotografias.
    if (
      !photoRepository
      || typeof photoRepository.create !== 'function'
      || typeof photoRepository.findById !== 'function'
      || typeof photoRepository.findByPlaceId !== 'function'
      || typeof photoRepository.delete !== 'function'
    ) {
      throw new TypeError(
        'PlacePhotoService precisa de um repositório de fotografias.',
      );
    }

    // Repositório usado para verificar se o lugar existe.
    if (
      !placeRepository
      || typeof placeRepository.findById !== 'function'
    ) {
      throw new TypeError(
        'PlacePhotoService precisa de um repositório de lugares.',
      );
    }

    // Responsável por remover o arquivo físico.
    if (
      !fileStorage
      || typeof fileStorage.remove !== 'function'
    ) {
      throw new TypeError(
        'PlacePhotoService precisa de um armazenamento de arquivos.',
      );
    }

    this.photoRepository = photoRepository;
    this.placeRepository = placeRepository;
    this.fileStorage = fileStorage;
  }

  async add(placeId, file, caption, authenticatedUser) {
    const user = authenticatedPrincipal(authenticatedUser);

    const validPlaceId = requireId(
      placeId,
      'O identificador do lugar é obrigatório.',
    );

    // O Multer colocará os dados do arquivo neste objeto.
    if (!file) {
      throw new ValidationError(
        'Selecione uma fotografia para enviar.',
      );
    }

    const place = this.placeRepository.findById(validPlaceId);

    if (!place) {
      // O arquivo já pode ter sido salvo pelo Multer.
      // Se o lugar não existe, removemos o arquivo abandonado.
      if (file.filename) {
        await this.fileStorage.remove(file.filename);
      }

      return null;
    }

    const photo = new PlacePhoto({
      id: randomUUID(),
      placeId: validPlaceId,
      uploaderId: user.id,
      filename: file.filename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      sizeBytes: file.size,
      caption: caption ?? '',
    });

    try {
      return this.photoRepository.create(photo);
    } catch (error) {
      // Se o banco falhar, o arquivo não deve ficar abandonado.
      await this.fileStorage.remove(file.filename);
      throw error;
    }
  }

  findByPlaceId(placeId) {
    const validPlaceId = requireId(
      placeId,
      'O identificador do lugar é obrigatório.',
    );

    // Não faz sentido listar fotos de um lugar inexistente.
    if (!this.placeRepository.findById(validPlaceId)) {
      return null;
    }

    return this.photoRepository.findByPlaceId(validPlaceId);
  }

  async delete(placeId, photoId, authenticatedUser) {
    const user = authenticatedPrincipal(authenticatedUser);

    const validPlaceId = requireId(
      placeId,
      'O identificador do lugar é obrigatório.',
    );

    const validPhotoId = requireId(
      photoId,
      'O identificador da fotografia é obrigatório.',
    );

    const place = this.placeRepository.findById(validPlaceId);

    // null representa lugar inexistente.
    if (!place) return null;

    const photo = this.photoRepository.findById(validPhotoId);

    // false representa fotografia inexistente naquele lugar.
    if (!photo || photo.placeId !== validPlaceId) {
      return false;
    }

    // A entidade verifica uploader, autor do lugar e administrador.
    photo.ensureCanBeDeletedBy(user, place);

    const deleted = this.photoRepository.delete(validPhotoId);

    if (deleted) {
      // Remove o arquivo somente depois de remover o registro do banco.
      await this.fileStorage.remove(photo.filename);
    }

    return deleted;
  }
}