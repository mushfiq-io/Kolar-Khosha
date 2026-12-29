import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { ApiError } from './lib/http.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/**
 * Cloud storage stub with a local disk fallback.
 * Configure STORAGE_PROVIDER=cloud plus CLOUD_STORAGE_* env vars to swap in a
 * real provider adapter later without changing call sites.
 */
class StorageService {
  constructor() {
    this.provider = process.env.STORAGE_PROVIDER || 'local';
    this.uploadDir = path.resolve(root, process.env.UPLOAD_DIR || 'server/uploads');
    this.cloudConfigured = Boolean(process.env.CLOUD_STORAGE_BUCKET && process.env.CLOUD_STORAGE_ACCESS_KEY);
    fs.mkdirSync(this.uploadDir, { recursive: true });
  }

  async put(buffer, originalName = 'photo.png', mime = 'image/png') {
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
      throw new ApiError(400, 'Empty upload.');
    }
    const allowed = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
    if (!allowed.includes(mime)) {
      throw new ApiError(400, 'Only PNG, JPEG, WebP, or GIF photos are supported.');
    }
    const maxBytes = Number(process.env.MAX_UPLOAD_MB || 5) * 1024 * 1024;
    if (buffer.length > maxBytes) {
      throw new ApiError(413, `Photo must be under ${process.env.MAX_UPLOAD_MB || 5} MB.`);
    }

    const ext = path.extname(originalName).toLowerCase() || (mime === 'image/jpeg' ? '.jpg' : '.png');
    const safeExt = ['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(ext) ? ext : '.png';
    const key = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`;

    if (this.provider === 'cloud') {
      if (!this.cloudConfigured) {
        // Graceful fallback: cloud stub is not configured, so persist locally.
        console.warn('[StorageService] Cloud credentials missing; using local disk fallback.');
      } else {
        throw new ApiError(501, 'Cloud storage adapter is not enabled yet.');
      }
    }

    fs.writeFileSync(path.join(this.uploadDir, key), buffer);
    return { key, url: `/uploads/${key}`, provider: 'local-fallback' };
  }

  getUrl(key) {
    return `/uploads/${path.basename(key)}`;
  }

  async delete(key) {
    const target = path.join(this.uploadDir, path.basename(key));
    if (fs.existsSync(target)) fs.unlinkSync(target);
  }
}

export const storage = new StorageService();
