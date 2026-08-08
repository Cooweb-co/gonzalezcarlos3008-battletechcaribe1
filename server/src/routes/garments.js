import { Router } from 'express';
import { CATEGORIES, SEASONS } from '../constants.js';
import { uploadGarmentImage } from '../middleware/upload.js';
import { deleteGarmentImage, saveGarmentImage } from '../services/imageStorage.js';
import { supabase } from '../supabaseClient.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { HttpError } from '../utils/httpError.js';

export const garmentsRouter = Router();

const SELECT_PUBLIC_FIELDS = 'id, name, category, color, season, image_url, created_at';

function toPublicGarment(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    color: row.color,
    season: row.season,
    imageUrl: row.image_url,
    createdAt: row.created_at,
  };
}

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

    let query = supabase
      .from('garments')
      .select(SELECT_PUBLIC_FIELDS)
      .order('created_at', { ascending: false });

    if (category) query = query.eq('category', category);
    if (color) query = query.eq('color', String(color).toLowerCase());
    if (season) query = query.in('season', [season, 'todas']);

    const { data, error } = await query;
    if (error) throw new HttpError(500, error.message);

    res.json(data.map(toPublicGarment));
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

    const { data, error } = await supabase
      .from('garments')
      .insert({
        name: (name?.trim() || 'Prenda sin nombre').slice(0, 80),
        category,
        color: color?.trim().toLowerCase().slice(0, 40) || null,
        season: season || 'todas',
        image_url: url,
        image_path: publicId,
      })
      .select(SELECT_PUBLIC_FIELDS)
      .single();

    if (error) {
      deleteGarmentImage({ url, publicId });
      throw new HttpError(500, error.message);
    }

    res.status(201).json(toPublicGarment(data));
  })
);

// DELETE /api/garments/:id
garmentsRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const { data: garment, error: findError } = await supabase
      .from('garments')
      .select('id, image_url, image_path')
      .eq('id', req.params.id)
      .maybeSingle();

    if (findError) throw new HttpError(500, findError.message);
    if (!garment) throw new HttpError(404, 'Prenda no encontrada.');

    const { error: deleteError } = await supabase.from('garments').delete().eq('id', garment.id);
    if (deleteError) throw new HttpError(500, deleteError.message);

    deleteGarmentImage({ url: garment.image_url, publicId: garment.image_path });
    res.status(204).send();
  })
);
