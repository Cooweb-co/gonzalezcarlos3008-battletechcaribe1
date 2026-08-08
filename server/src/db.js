import Database from 'better-sqlite3';
import { existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, '..', 'data');
if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true });

export const db = new Database(path.join(dataDir, 'closet.sqlite'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS garments (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('superior', 'inferior', 'calzado')),
    color TEXT,
    season TEXT NOT NULL DEFAULT 'todas' CHECK (season IN ('todas', 'verano', 'invierno', 'primavera', 'otono')),
    image_url TEXT NOT NULL,
    image_public_id TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS favorite_outfits (
    id TEXT PRIMARY KEY,
    top_id TEXT NOT NULL REFERENCES garments(id) ON DELETE CASCADE,
    bottom_id TEXT NOT NULL REFERENCES garments(id) ON DELETE CASCADE,
    shoes_id TEXT NOT NULL REFERENCES garments(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_garments_category ON garments(category);
`);
