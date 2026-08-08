# 👗 Closet Matcher — Tu estilista digital

Aplicación fullstack para registrar las prendas de tu armario y generar
combinaciones de outfits automáticas, combinando una prenda superior, una
inferior y un calzado al azar.

## Demo / Hosting

| Servicio | URL |
| --- | --- |
| Frontend | https://caribetech.gobeapp.com |
| API | https://apicaribetech.gobeapp.com |

## Funcionalidad

- **Registrar prendas**: sube una imagen, asígnale nombre, categoría
  (superior / inferior / calzado), color y temporada.
- **Galería**: visualiza todas las prendas registradas, con filtros por
  categoría, color y temporada.
- **Generador de outfits**: un botón combina al azar una prenda de cada
  categoría (superior + inferior + calzado).
- **Favoritos**: guarda las combinaciones que más te gusten y elimínalas
  cuando quieras.
- **Persistencia real**: prendas, favoritos e imágenes se guardan en
  Supabase (Postgres + Storage), no en LocalStorage, así que sobreviven a
  refrescos, redeploys y distintos dispositivos.

## Arquitectura

```
client/   React 18 + Vite + Tailwind CSS       (SPA)
server/   Node.js + Express                    (API REST)
supabase/ Migraciones SQL (Postgres + Storage)  (persistencia)
```

```
Cliente (React) → API REST (Express) → Supabase (Postgres + Storage)
                                      ↳ Cloudinary (opcional, si hay credenciales)
```

- **Base de datos**: tablas `garments` y `favorite_outfits` en Supabase
  Postgres, con Row Level Security habilitado (ver
  `supabase/migrations/`).
- **Imágenes**: se suben al bucket público `garments` de Supabase Storage
  por defecto. Si defines credenciales de Cloudinary en `server/.env`, la
  API sube ahí en su lugar. Sin ninguna de las dos, cae a disco local
  (`server/uploads`) — útil solo para desarrollo offline.
- **Sin autenticación**: fuera del alcance del reto. Las políticas RLS de
  Supabase están explícitamente abiertas para lectura/escritura pública en
  vez de dejar las tablas sin RLS (ver comentarios en la migración).

## Requerimientos

- Node.js ≥ 18.18
- Una cuenta de [Supabase](https://supabase.com) (gratis) con las
  migraciones de `supabase/migrations/` aplicadas.

## Puesta en marcha local

### 1. Backend

```bash
cd server
cp .env.example .env
# completa SUPABASE_URL y SUPABASE_ANON_KEY (Project Settings > API)
npm install
npm run dev      # http://localhost:5000
```

### 2. Frontend

```bash
cd client
cp .env.example .env
# ajusta VITE_API_URL si tu API no corre en localhost:5000
npm install
npm run dev       # http://localhost:5173
```

## Build de producción

```bash
# Frontend: genera client/dist (estático, para cualquier hosting estático)
cd client && npm run build

# Backend: empaqueta con esbuild en un único archivo autocontenido
cd server && npm run build   # genera server/dist/index.cjs
npm start                    # node dist/index.cjs
```

El bundle del backend (`dist/index.cjs`) no necesita `node_modules` en
producción: todas las dependencias quedan incluidas en ese único archivo,
así que basta con subir `dist/index.cjs` + `package.json` (para los
metadatos/`engines`) y configurar las variables de entorno del hosting.

### Variables de entorno

**`server/.env`**

| Variable | Descripción |
| --- | --- |
| `PORT` | Puerto de la API (default `5000`). |
| `CLIENT_URL` | Origen permitido por CORS (URL del frontend). |
| `SUPABASE_URL` / `SUPABASE_ANON_KEY` | Credenciales del proyecto de Supabase. |
| `CLOUDINARY_*` | Opcional: si se completan, las imágenes se suben a Cloudinary en vez de Supabase Storage. |

**`client/.env`**

| Variable | Descripción |
| --- | --- |
| `VITE_API_URL` | URL base de la API (se incrusta en el build; en Vite las variables `VITE_*` se resuelven en build-time). |

## Endpoints principales

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/api/garments?category=&color=&season=` | Lista prendas, con filtros opcionales. |
| `POST` | `/api/garments` | Sube una prenda (`multipart/form-data`: `image`, `name`, `category`, `color`, `season`). |
| `DELETE` | `/api/garments/:id` | Elimina una prenda y su imagen. |
| `GET` | `/api/outfits/random` | Genera un outfit aleatorio (1 prenda por categoría). |
| `GET` | `/api/outfits/favorites` | Lista los outfits favoritos. |
| `POST` | `/api/outfits/favorites` | Guarda un outfit como favorito. |
| `DELETE` | `/api/outfits/favorites/:id` | Elimina un favorito. |

## Seguridad

- Row Level Security habilitado en todas las tablas de Supabase.
- Validación de tipo (`image/jpeg|png|webp|gif`) y tamaño (≤ 5MB) de imagen
  tanto en cliente como en servidor.
- Cabeceras de seguridad con `helmet` y rate limiting en los endpoints de
  escritura (`express-rate-limit`).
- Sin secretos en el repositorio: `.env` está en `.gitignore`, solo se
  versiona `.env.example`. La clave de Supabase usada es la `anon`
  (publishable), diseñada para exponerse en cliente/servidor por igual.
- Sin `stack traces` ni detalles internos expuestos en respuestas de error.

## Estructura del proyecto

```
server/
  src/
    routes/           garments.js, outfits.js
    middleware/        upload.js (multer), errorHandler.js
    services/          imageStorage.js (Cloudinary / Supabase Storage / disco)
    supabaseClient.js
    constants.js
client/
  src/
    components/         UploadForm, Gallery, FilterBar, GarmentCard,
                         OutfitGenerator, OutfitSlot, FavoritesList, Toast
    context/            ClosetContext (estado global de prendas/favoritos)
    hooks/useCloset.js
    api.js
supabase/
  migrations/           esquema + políticas RLS + bucket de Storage
```
