import multer from 'multer';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

function fileFilter(_req, file, cb) {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    cb(new Error('Formato de imagen no soportado. Usa JPG, PNG, WEBP o GIF.'));
    return;
  }
  cb(null, true);
}

// Buffer en memoria: la ruta decide si sube a Cloudinary o guarda en disco.
export const uploadGarmentImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE_BYTES, files: 1 },
  fileFilter,
}).single('image');
