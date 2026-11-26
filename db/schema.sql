-- EaseTask — schéma PostgreSQL (Neon)
-- Exécuté automatiquement au démarrage du serveur, ou manuellement :
--   npm run db:init

CREATE TABLE IF NOT EXISTS users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name          text NOT NULL,
  email         text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS plans (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name          text NOT NULL,
  crop          text NOT NULL,
  plot          text NOT NULL DEFAULT '',
  region        text NOT NULL DEFAULT '',
  soil          text NOT NULL DEFAULT 'limoneux',
  irrigation    text NOT NULL DEFAULT 'pluvial',
  area_ha       numeric(10, 2) NOT NULL CHECK (area_ha > 0),
  planting_date date NOT NULL,
  budget        integer NOT NULL DEFAULT 0,
  workers       integer NOT NULL DEFAULT 0,
  notes         text NOT NULL DEFAULT '',
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS plans_user_created_idx
  ON plans (user_id, created_at DESC);
