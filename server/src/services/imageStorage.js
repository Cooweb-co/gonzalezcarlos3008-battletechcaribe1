import { v2 as cloudinary } from 'cloudinary';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, unlink, writeFile } from 'node:fs';
import path from 'node:path';
import { GARMENTS_BUCKET, supabase } from '../supabaseClient.js';

// Se resuelve contra el cwd del proceso (la raíz de server/, tal como lo
// deja `npm start`/`npm run dev`) en vez de import.meta.url: tras el build
// con esbuild todo el código queda en un único dist/index.js, por lo que
// una ruta relativa al archivo fuente original ya no sería correcta.
const uploadsDir = path.join(process.cwd(), 'uploads');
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
 * Guarda la imagen de una prenda. Orden de preferencia:
 *   1. Cloudinary, si hay credenciales configuradas.
 *   2. Supabase Storage (bucket público `garments`) — persiste entre despliegues.
 *   3. Disco local, como último recurso para desarrollo sin credenciales.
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

  if (supabase) {
    const { error } = await supabase.storage
      .from(GARMENTS_BUCKET)
      .upload(filename, file.buffer, { contentType: file.mimetype, upsert: false });
    if (error) throw error;

    const { data } = supabase.storage.from(GARMENTS_BUCKET).getPublicUrl(filename);
    return { url: data.publicUrl, publicId: filename };
  }

  await new Promise((resolve, reject) => {
    writeFile(path.join(uploadsDir, filename), file.buffer, (err) =>
      err ? reject(err) : resolve()
    );
  });
  return { url: `/uploads/${filename}`, publicId: null };
}

/** Elimina una imagen previamente guardada (Cloudinary, Supabase Storage o local). */
export function deleteGarmentImage({ url, publicId }) {
  if (cloudinaryEnabled && publicId) {
    cloudinary.uploader.destroy(publicId).catch(() => {
      /* limpieza best-effort: no bloquea la respuesta al cliente */
    });
    return;
  }
  if (supabase && publicId) {
    supabase.storage
      .from(GARMENTS_BUCKET)
      .remove([publicId])
      .catch(() => {
        /* limpieza best-effort */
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
