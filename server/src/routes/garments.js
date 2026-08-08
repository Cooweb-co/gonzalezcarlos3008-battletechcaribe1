import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import { CATEGORIES, SEASONS } from '../constants.js';
import { db } from '../db.js';
import { uploadGarmentImage } from '../middleware/upload.js';
import { deleteGarmentImage, saveGarmentImage } from '../services/imageStorage.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { HttpError } from '../utils/httpError.js';

export const garmentsRouter = Router();

const listStmt = db.prepare(`
  SELECT id, name, category, color, season, image_url AS imageUrl, created_at AS createdAt
  FROM garments
  WHERE (@category IS NULL OR category = @category)
    AND (@color IS NULL OR color = @color)
    AND (@season IS NULL OR season = @season OR season = 'todas')
  ORDER BY created_at DESC
`);

const insertStmt = db.prepare(`
  INSERT INTO garments (id, name, category, color, season, image_url, image_public_id)
  VALUES (@id, @name, @category, @color, @season, @imageUrl, @imagePublicId)
`);

const findByIdStmt = db.prepare(
  `SELECT id, name, category, color, season, image_url AS imageUrl, image_public_id AS imagePublicId FROM garments WHERE id = ?`
);

const deleteStmt = db.prepare(`DELETE FROM garments WHERE id = ?`);

// GET /api/garments?category=&color=&season=
garmentsRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const { category, color, season } = req.query;
    if (category && !CATEGORIES.includes(category)) {
      throw new HttpError(400, `category inválida. Usa una de: ${CATEGORIES.join(', ')}`);
    }
    if (season && !SEASONS.includes(season)) {
      throw new HttpError(400, `season inválida. Usa una de: ${SEASONS.join(', ')}`);
    }
    const garments = listStmt.all({
      category: category ?? null,
      color: color ? String(color).toLowerCase() : null,
      season: season ?? null,
    });
    res.json(garments);
  })
);

// POST /api/garments  (multipart/form-data: image, name, category, color, season)
garmentsRouter.post(
  '/',
  uploadGarmentImage,
  asyncHandler(async (req, res) => {
    const { name, category, color, season } = req.body;

    if (!req.file) {
      throw new HttpError(400, 'Debes adjuntar una imagen de la prenda.');
    }
    if (!category || !CATEGORIES.includes(category)) {
      throw new HttpError(400, `category es obligatoria. Usa una de: ${CATEGORIES.join(', ')}`);
    }
    if (season && !SEASONS.includes(season)) {
      throw new HttpError(400, `season inválida. Usa una de: ${SEASONS.join(', ')}`);
    }

    const { url, publicId } = await saveGarmentImage(req.file);

    const garment = {
      id: randomUUID(),
      name: (name?.trim() || 'Prenda sin nombre').slice(0, 80),
      category,
      color: color?.trim().toLowerCase().slice(0, 40) || null,
      season: season || 'todas',
      imageUrl: url,
      imagePublicId: publicId,
    };

    insertStmt.run(garment);
    const { imagePublicId, ...publicGarment } = garment;
    res.status(201).json(publicGarment);
  })
);

// DELETE /api/garments/:id
garmentsRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const garment = findByIdStmt.get(req.params.id);
    if (!garment) {
      throw new HttpError(404, 'Prenda no encontrada.');
    }
    deleteStmt.run(garment.id);
    deleteGarmentImage({ url: garment.imageUrl, publicId: garment.imagePublicId });
    res.status(204).send();
  })
);
