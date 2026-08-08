import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_ANON_KEY;

export const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

if (!supabaseConfigured) {
  console.warn(
    '[closet-matcher] SUPABASE_URL/SUPABASE_ANON_KEY no configuradas: la API no podrá leer ni ' +
      'guardar prendas o favoritos hasta que completes server/.env (ver server/.env.example).'
  );
}

// La API usa la clave pública (anon) por diseño: las tablas tienen Row Level
// Security habilitado y este proyecto no requiere autenticación de usuario.
export const supabase = supabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } })
  : null;

export const GARMENTS_BUCKET = 'garments';
