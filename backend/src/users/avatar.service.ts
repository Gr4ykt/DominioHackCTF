import { createReadStream, mkdirSync, type ReadStream } from 'node:fs';
import { rename, stat, unlink, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import sharp from 'sharp';
import type { Env } from '../config/env.validation.js';

const AVATAR_SIZE = 300;
// Solo formatos rasterizados seguros. Nada de SVG (ejecuta scripts) ni GIF.
const ALLOWED_FORMATS = new Set(['jpeg', 'png', 'webp']);
// Tope de píxeles de entrada: corta las "bombas de descompresión" (una imagen
// de pocos KB que se expande a cientos de MP y agota la RAM).
const MAX_INPUT_PIXELS = 24_000_000; // ~24 MP

/**
 * Procesa y almacena los avatares de usuario de forma segura.
 *
 * La defensa real no es validar la extensión ni el Content-Type (ambos los
 * controla el cliente), sino **re-encodear** la imagen: se decodifica y se
 * vuelve a escribir como WebP 300x300. El resultado son píxeles nuevos, sin
 * metadata (EXIF fuera), así que cualquier payload incrustado o archivo
 * políglota (p. ej. un .php disfrazado de .jpg) no sobrevive. El archivo se
 * sirve siempre como `image/webp` con `nosniff`, de modo que el navegador
 * nunca lo interpreta como HTML/script.
 */
@Injectable()
export class AvatarService {
  private readonly logger = new Logger(AvatarService.name);
  private readonly dir: string;

  constructor(config: ConfigService<Env, true>) {
    this.dir = resolve(config.get('AVATAR_STORAGE_DIR', { infer: true }));
    mkdirSync(this.dir, { recursive: true });
  }

  private fileFor(userId: string) {
    // El nombre lo fija el servidor con el UUID del usuario: nunca se usa el
    // nombre de archivo que envía el cliente (evita path traversal).
    return join(this.dir, `${userId}.webp`);
  }

  /** Valida que el buffer sea una imagen permitida y la guarda ya procesada. */
  async processAndSave(userId: string, input: Buffer): Promise<void> {
    // 1) Leer metadata (decodifica la cabecera) con tope de píxeles y sin animación.
    let format: string | undefined;
    try {
      const meta = await sharp(input, {
        limitInputPixels: MAX_INPUT_PIXELS,
        animated: false,
      }).metadata();
      format = meta.format;
    } catch {
      throw new BadRequestException('El archivo no es una imagen válida');
    }
    if (!format || !ALLOWED_FORMATS.has(format)) {
      throw new BadRequestException('Formato no permitido. Usa JPG, PNG o WebP.');
    }

    // 2) Re-encodear: rotar según EXIF y descartarlo, recortar a 300x300 y
    //    escribir WebP. sharp no conserva metadata salvo withMetadata().
    let output: Buffer;
    try {
      output = await sharp(input, {
        limitInputPixels: MAX_INPUT_PIXELS,
        animated: false,
      })
        .rotate()
        .resize(AVATAR_SIZE, AVATAR_SIZE, { fit: 'cover', position: 'centre' })
        .webp({ quality: 82 })
        .toBuffer();
    } catch (error) {
      this.logger.warn(
        `No se pudo procesar el avatar de ${userId}: ${(error as Error).message}`,
      );
      throw new BadRequestException('No se pudo procesar la imagen');
    }

    // 3) Escritura atómica (temp + rename) para no servir un archivo a medias.
    const finalPath = this.fileFor(userId);
    const tmpPath = `${finalPath}.${process.pid}.tmp`;
    await writeFile(tmpPath, output);
    await rename(tmpPath, finalPath);
  }

  async remove(userId: string): Promise<void> {
    await unlink(this.fileFor(userId)).catch(() => undefined);
  }

  /** Devuelve un stream del avatar y su tamaño, o null si el usuario no tiene. */
  async open(userId: string): Promise<{ stream: ReadStream; size: number } | null> {
    const path = this.fileFor(userId);
    try {
      const info = await stat(path);
      return { stream: createReadStream(path), size: info.size };
    } catch {
      return null;
    }
  }
}
