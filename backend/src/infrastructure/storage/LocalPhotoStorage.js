import { mkdir, unlink } from 'node:fs/promises';
import {
  basename,
  join,
  resolve,
} from 'node:path';
import { ValidationError } from '../../domain/errors/DomainError.js';

export class LocalPhotoStorage {
  constructor({
    directory = resolve('uploads', 'places'),
  } = {}) {
    // Permite usar outra pasta durante os testes.
    if (
      typeof directory !== 'string'
      || !directory.trim()
    ) {
      throw new TypeError(
        'LocalPhotoStorage precisa de um diretório válido.',
      );
    }

    // Guarda sempre o caminho absoluto da pasta.
    this.directory = resolve(directory);
  }

  async ensureDirectory() {
    // recursive cria também as pastas anteriores, se necessário.
    await mkdir(this.directory, {
      recursive: true,
    });

    return this.directory;
  }

  pathFor(filename) {
    if (
      typeof filename !== 'string'
      || !filename.trim()
    ) {
      throw new ValidationError(
        'O nome do arquivo da fotografia é obrigatório.',
      );
    }

    const normalizedFilename = filename.trim();

    // Impede caminhos como ../../arquivo-secreto.txt.
    if (basename(normalizedFilename) !== normalizedFilename) {
      throw new ValidationError(
        'O nome do arquivo da fotografia é inválido.',
      );
    }

    return join(
      this.directory,
      normalizedFilename,
    );
  }

  async remove(filename) {
    const filePath = this.pathFor(filename);

    try {
      await unlink(filePath);
      return true;
    } catch (error) {
      // Se o arquivo já não existe, não é necessário falhar.
      if (error.code === 'ENOENT') {
        return false;
      }

      throw error;
    }
  }
}