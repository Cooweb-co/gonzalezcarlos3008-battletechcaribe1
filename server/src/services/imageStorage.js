import { v2 as cloudinary } from 'cloudinary';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, unlink, writeFile } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, '..', '..', 'uploads');
if (!existsSync(uploadsDir)) mkdirSync(uploadsDir, { recursive: true });

const cloudinaryEnabled = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
);

if (cloudinaryEnabled) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

const EXTENSION_BY_MIME = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

/**
 * Guarda la imagen de una prenda. Usa Cloudinary si hay credenciales
 * configuradas; en caso contrario cae en almacenamiento local en disco.
 * @param {Express.Multer.File} file
 * @returns {Promise<{ url: string, publicId: string | null }>}
 */
export async function saveGarmentImage(file) {
  if (cloudinaryEnabled) {
    const uploaded = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'closet-matcher', resource_type: 'image' },
        (error, result) => (error ? reject(error) : resolve(result))
      );
      stream.end(file.buffer);
    });
    return { url: uploaded.secure_url, publicId: uploaded.public_id };
  }

  const extension = EXTENSION_BY_MIME[file.mimetype] ?? 'jpg';
  const filename = `${randomUUID()}.${extension}`;
  await new Promise((resolve, reject) => {
    writeFile(path.join(uploadsDir, filename), file.buffer, (err) =>
      err ? reject(err) : resolve()
    );
  });
  return { url: `/uploads/${filename}`, publicId: null };
}

/** Elimina una imagen previamente guardada (Cloudinary o local). */
export function deleteGarmentImage({ url, publicId }) {
  if (cloudinaryEnabled && publicId) {
    cloudinary.uploader.destroy(publicId).catch(() => {
      /* limpieza best-effort: no bloquea la respuesta al cliente */
    });
    return;
  }
  if (url?.startsWith('/uploads/')) {
    const filename = path.basename(url);
    unlink(path.join(uploadsDir, filename), () => {
      /* limpieza best-effort */
    });
  }
}

export { cloudinaryEnabled, uploadsDir };
