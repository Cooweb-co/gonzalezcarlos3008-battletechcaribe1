import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import { db } from '../db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { HttpError } from '../utils/httpError.js';

export const outfitsRouter = Router();

const randomByCategoryStmt = db.prepare(
  `SELECT id, name, category, color, season, image_url AS imageUrl FROM garments WHERE category = ? ORDER BY RANDOM() LIMIT 1`
);

const garmentByIdAndCategoryStmt = db.prepare(
  `SELECT id FROM garments WHERE id = ? AND category = ?`
);

const insertFavoriteStmt = db.prepare(`
  INSERT INTO favorite_outfits (id, top_id, bottom_id, shoes_id)
  VALUES (@id, @topId, @bottomId, @shoesId)
`);

const listFavoritesStmt = db.prepare(`
  SELECT
    f.id AS id,
    f.created_at AS createdAt,
    t.id AS topId, t.name AS topName, t.image_url AS topImageUrl, t.color AS topColor,
    b.id AS bottomId, b.name AS bottomName, b.image_url AS bottomImageUrl, b.color AS bottomColor,
    s.id AS shoesId, s.name AS shoesName, s.image_url AS shoesImageUrl, s.color AS shoesColor
  FROM favorite_outfits f
  JOIN garments t ON t.id = f.top_id
  JOIN garments b ON b.id = f.bottom_id
  JOIN garments s ON s.id = f.shoes_id
  ORDER BY f.created_at DESC
`);

const deleteFavoriteStmt = db.prepare(`DELETE FROM favorite_outfits WHERE id = ?`);

function shapeFavoriteRow(row) {
  return {
    id: row.id,
    createdAt: row.createdAt,
    top: { id: row.topId, name: row.topName, imageUrl: row.topImageUrl, color: row.topColor },
    bottom: { id: row.bottomId, name: row.bottomName, imageUrl: row.bottomImageUrl, color: row.bottomColor },
    shoes: { id: row.shoesId, name: row.shoesName, imageUrl: row.shoesImageUrl, color: row.shoesColor },
  };
}

// GET /api/outfits/random -> una prenda aleatoria por categoría
outfitsRouter.get(
  '/random',
  asyncHandler(async (_req, res) => {
    const top = randomByCategoryStmt.get('superior');
    const bottom = randomByCategoryStmt.get('inferior');
    const shoes = randomByCategoryStmt.get('calzado');

    if (!top || !bottom || !shoes) {
      throw new HttpError(
        409,
        'Necesitas al menos una prenda superior, una inferior y un calzado registrados.'
      );
    }
    res.json({ top, bottom, shoes });
  })
);

// GET /api/outfits/favorites
outfitsRouter.get(
  '/favorites',
  asyncHandler(async (_req, res) => {
    res.json(listFavoritesStmt.all().map(shapeFavoriteRow));
  })
);

// POST /api/outfits/favorites  { topId, bottomId, shoesId }
outfitsRouter.post(
  '/favorites',
  asyncHandler(async (req, res) => {
    const { topId, bottomId, shoesId } = req.body;
    if (!topId || !bottomId || !shoesId) {
      throw new HttpError(400, 'topId, bottomId y shoesId son obligatorios.');
    }
    if (
      !garmentByIdAndCategoryStmt.get(topId, 'superior') ||
      !garmentByIdAndCategoryStmt.get(bottomId, 'inferior') ||
      !garmentByIdAndCategoryStmt.get(shoesId, 'calzado')
    ) {
      throw new HttpError(400, 'Alguna prenda no existe o no pertenece a su categoría.');
    }

    const id = randomUUID();
    insertFavoriteStmt.run({ id, topId, bottomId, shoesId });
    res.status(201).json(shapeFavoriteRow(listFavoritesStmt.all().find((row) => row.id === id)));
  })
);

// DELETE /api/outfits/favorites/:id
outfitsRouter.delete(
  '/favorites/:id',
  asyncHandler(async (req, res) => {
    const result = deleteFavoriteStmt.run(req.params.id);
    if (result.changes === 0) {
      throw new HttpError(404, 'Favorito no encontrado.');
    }
    res.status(204).send();
  })
);
