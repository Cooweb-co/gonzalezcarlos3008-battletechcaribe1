import multer from 'multer';
import { HttpError } from '../utils/httpError.js';

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE' ? 'La imagen supera el tamaño máximo de 5MB.' : err.message;
    return res.status(400).json({ error: message });
  }
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message });
  }

  // No exponemos detalles internos/stack traces al cliente.
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor.' });
}
