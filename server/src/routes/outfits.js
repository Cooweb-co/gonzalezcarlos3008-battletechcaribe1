import { Router } from 'express';
import { supabase } from '../supabaseClient.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { HttpError } from '../utils/httpError.js';

export const outfitsRouter = Router();

const FAVORITE_SELECT = `
  id, created_at,
  top:garments!top_id(id, name, image_url, color),
  bottom:garments!bottom_id(id, name, image_url, color),
  shoes:garments!shoes_id(id, name, image_url, color)
`;

function toPublicGarment(row) {
  if (!row) return null;
  return { id: row.id, name: row.name, imageUrl: row.image_url, color: row.color };
}

function toPublicFavorite(row) {
  return {
    id: row.id,
    createdAt: row.created_at,
    top: toPublicGarment(row.top),
    bottom: toPublicGarment(row.bottom),
    shoes: toPublicGarment(row.shoes),
  };
}

async function pickRandomGarment(category) {
  const { data, error } = await supabase
    .from('garments')
    .select('id, name, category, color, season, image_url')
    .eq('category', category);

  if (error) throw new HttpError(500, error.message);
  if (!data.length) return null;

  const chosen = data[Math.floor(Math.random() * data.length)];
  return {
    id: chosen.id,
    name: chosen.name,
    category: chosen.category,
    color: chosen.color,
    season: chosen.season,
    imageUrl: chosen.image_url,
  };
}

// GET /api/outfits/random -> una prenda aleatoria por categoría
outfitsRouter.get(
  '/random',
  asyncHandler(async (_req, res) => {
    const [top, bottom, shoes] = await Promise.all([
      pickRandomGarment('superior'),
      pickRandomGarment('inferior'),
      pickRandomGarment('calzado'),
    ]);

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
    const { data, error } = await supabase
      .from('favorite_outfits')
      .select(FAVORITE_SELECT)
      .order('created_at', { ascending: false });

    if (error) throw new HttpError(500, error.message);
    res.json(data.map(toPublicFavorite));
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

    const [{ data: top }, { data: bottom }, { data: shoes }] = await Promise.all([
      supabase.from('garments').select('id').eq('id', topId).eq('category', 'superior').maybeSingle(),
      supabase.from('garments').select('id').eq('id', bottomId).eq('category', 'inferior').maybeSingle(),
      supabase.from('garments').select('id').eq('id', shoesId).eq('category', 'calzado').maybeSingle(),
    ]);

    if (!top || !bottom || !shoes) {
      throw new HttpError(400, 'Alguna prenda no existe o no pertenece a su categoría.');
    }

    const { data, error } = await supabase
      .from('favorite_outfits')
      .insert({ top_id: topId, bottom_id: bottomId, shoes_id: shoesId })
      .select(FAVORITE_SELECT)
      .single();

    if (error) throw new HttpError(500, error.message);
    res.status(201).json(toPublicFavorite(data));
  })
);

// DELETE /api/outfits/favorites/:id
outfitsRouter.delete(
  '/favorites/:id',
  asyncHandler(async (req, res) => {
    const { data, error } = await supabase
      .from('favorite_outfits')
      .delete()
      .eq('id', req.params.id)
      .select('id')
      .maybeSingle();

    if (error) throw new HttpError(500, error.message);
    if (!data) throw new HttpError(404, 'Favorito no encontrado.');
    res.status(204).send();
  })
);
