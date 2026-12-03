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

-- ── Récupération de mot de passe (ajouts additifs) ─────────────────
-- `password_changed_at` date le dernier changement : un JWT émis avant est
-- refusé (claim `pca`), donc un mot de passe volé ne survit pas au reset.
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_changed_at timestamptz NOT NULL DEFAULT now();

-- Jetons opaques à usage unique. Seul le SHA-256 est stocké : une fuite de la
-- table ne permet pas de reconstruire un lien.
CREATE TABLE IF NOT EXISTS auth_tokens (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type       text NOT NULL,
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  used_at    timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS auth_tokens_user_idx
  ON auth_tokens (user_id, type, created_at DESC);
