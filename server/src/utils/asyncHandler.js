/** Envuelve un handler async para reenviar errores a next() sin try/catch repetido. */
export function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}
