import { PlacePhoto } from '../../domain/entities/PlacePhoto.js';

// Colunas utilizadas nas consultas.
// Manter essa lista evita usar SELECT *.
const PHOTO_COLUMNS = `
  id,
  place_id,
  uploader_id,
  filename,
  original_name,
  mime_type,
  size_bytes,
  caption,
  created_at
`;

// Converte o formato do banco para uma entidade PlacePhoto.
function toPhoto(row) {
  if (!row) return null;

  return new PlacePhoto({
    id: row.id,
    placeId: row.place_id,
    uploaderId: row.uploader_id,
    filename: row.filename,
    originalName: row.original_name,
    mimeType: row.mime_type,
    sizeBytes: row.size_bytes,
    caption: row.caption,
    createdAt: row.created_at,
  });
}

export class PlacePhotoRepository {
  constructor(database) {
    // O repositório precisa de uma conexão com o banco.
    if (!database) {
      throw new TypeError(
        'PlacePhotoRepository precisa de uma conexão com o banco de dados.',
      );
    }

    this.database = database;
  }

  create(photo) {
    // Salva os metadados da fotografia.
    this.database.prepare(`
      INSERT INTO place_photos (
        id,
        place_id,
        uploader_id,
        filename,
        original_name,
        mime_type,
        size_bytes,
        caption,
        created_at
      )
      VALUES (
        @id,
        @placeId,
        @uploaderId,
        @filename,
        @originalName,
        @mimeType,
        @sizeBytes,
        @caption,
        @createdAt
      )
    `).run({
      id: photo.id,
      placeId: photo.placeId,
      uploaderId: photo.uploaderId,
      filename: photo.filename,
      originalName: photo.originalName,
      mimeType: photo.mimeType,
      sizeBytes: photo.sizeBytes,
      caption: photo.caption,
      createdAt: photo.createdAt,
    });

    return photo;
  }

  findById(id) {
    // Retorna uma fotografia ou null quando ela não existe.
    const row = this.database.prepare(`
      SELECT ${PHOTO_COLUMNS}
      FROM place_photos
      WHERE id = ?
    `).get(id);

    return toPhoto(row);
  }

  findByPlaceId(placeId) {
    // Lista primeiro as fotografias mais recentes.
    const rows = this.database.prepare(`
      SELECT ${PHOTO_COLUMNS}
      FROM place_photos
      WHERE place_id = ?
      ORDER BY created_at DESC, id DESC
    `).all(placeId);

    return rows.map(toPhoto);
  }

  delete(id) {
    // Informa se algum registro foi realmente removido.
    const result = this.database.prepare(`
      DELETE FROM place_photos
      WHERE id = ?
    `).run(id);

    return result.changes > 0;
  }
}