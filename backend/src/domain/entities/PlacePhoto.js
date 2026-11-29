import {
  PermissionError,
  ValidationError,
} from '../errors/DomainError.js';

// Tipos de imagem aceitos pelo sistema.
const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export class PlacePhoto {
  constructor({
    id,
    placeId,
    uploaderId,
    filename,
    originalName,
    mimeType,
    sizeBytes,
    caption = '',
    createdAt = new Date().toISOString(),
  }) {
    // Toda foto precisa estar identificada e ligada a um lugar e usuário.
    if (
      !id?.trim()
      || !placeId?.trim()
      || !uploaderId?.trim()
      || !filename?.trim()
      || !originalName?.trim()
    ) {
      throw new ValidationError(
        'A fotografia precisa de um identificador, lugar, usuário e nome de arquivo.',
      );
    }

    // Impede o cadastro de arquivos que não sejam imagens permitidas.
    if (!ALLOWED_IMAGE_TYPES.has(mimeType)) {
      throw new ValidationError(
        'A fotografia deve estar no formato JPEG, PNG ou WebP.',
      );
    }

    // O tamanho deve ser um número inteiro positivo, medido em bytes.
    if (!Number.isInteger(sizeBytes) || sizeBytes <= 0) {
      throw new ValidationError(
        'O tamanho da fotografia deve ser maior que zero.',
      );
    }

    // A legenda é opcional, mas precisa ser texto quando for informada.
    if (typeof caption !== 'string') {
      throw new ValidationError(
        'A legenda da fotografia deve ser um texto.',
      );
    }

    // Confere se a data recebida é válida.
    if (Number.isNaN(Date.parse(createdAt))) {
      throw new ValidationError(
        'A data de criação da fotografia é inválida.',
      );
    }

    this.id = id.trim();
    this.placeId = placeId.trim();
    this.uploaderId = uploaderId.trim();
    this.filename = filename.trim();
    this.originalName = originalName.trim();
    this.mimeType = mimeType;
    this.sizeBytes = sizeBytes;
    this.caption = caption.trim();
    this.createdAt = createdAt;
  }

  canBeDeletedBy(user, place) {
    // Sem usuário ou lugar, não é possível autorizar a exclusão.
    if (!user || !place) return false;

    return (
      user.id === this.uploaderId
      || user.id === place.authorId
      || user.isAdmin === true
      || user.role === 'admin'
    );
  }

  ensureCanBeDeletedBy(user, place) {
    // Centraliza a regra de permissão dentro da entidade.
    if (!this.canBeDeletedBy(user, place)) {
      throw new PermissionError(
        'Somente quem enviou a fotografia, o autor do lugar ou um administrador pode excluí-la.',
      );
    }
  }
}
