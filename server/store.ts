import { neon } from '@neondatabase/serverless'
import { createHash, randomBytes, randomUUID } from 'node:crypto'
import bcrypt from 'bcryptjs'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

export interface UserRow {
  id: string
  name: string
  email: string
  password_hash: string
  password_changed_at?: string
  created_at: string
}

export interface PlanRow {
  id: string
  user_id: string
  name: string
  crop: string
  plot: string
  region: string
  soil: string
  irrigation: string
  area_ha: number
  planting_date: string
  budget: number
  workers: number
  notes: string
  created_at: string
}

export type NewPlan = Omit<PlanRow, 'id' | 'user_id' | 'created_at'>

type Sql = ReturnType<typeof neon>

let sql: Sql | null = null
let mode: 'neon' | 'memory' = 'memory'

export const dbMode = (): 'neon' | 'memory' => mode

interface AuthTokenRow {
  user_id: string
  type: string
  token_hash: string
  expires_at: string
  used_at: string | null
  created_at: string
}

const memory = {
  users: [] as UserRow[],
  plans: [] as PlanRow[],
  tokens: [] as AuthTokenRow[],
}

const todayIso = () => new Date().toISOString().slice(0, 10)

const shift = (days: number) => {
  const date = new Date()
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

function seedDemo() {
  if (memory.users.length > 0) return
  const demoId = '8f1c2a4e-6b7d-4c3f-9a1e-2d5b8c7a9e01'
  memory.users.push({
    id: demoId,
    name: 'Awa Diop',
    email: 'demo@easetask.sn',
    password_hash: bcrypt.hashSync('demo1234', 10),
    created_at: new Date().toISOString(),
  })
  memory.plans.push(
    {
      id: '1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d',
      user_id: demoId,
      name: 'Maïs pluvial — champ Nord',
      crop: 'mais',
      plot: 'Champ Nord',
      region: 'Thiès',
      soil: 'Limoneux',
      irrigation: 'pluvial',
      area_ha: 2.5,
      planting_date: shift(-35),
      budget: 450000,
      workers: 6,
      notes: 'Parcelle labourée au tracteur, semences hybrides.',
      created_at: new Date().toISOString(),
    },
    {
      id: '2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e',
      user_id: demoId,
      name: 'Oignon contre-saison — bas-fond',
      crop: 'oignon',
      plot: 'Bas-fond',
      region: 'Niayes',
      soil: 'Sableux',
      irrigation: 'irrigue',
      area_ha: 0.8,
      planting_date: shift(-20),
      budget: 600000,
      workers: 4,
      notes: 'Irrigation par motopompe, accès au forage du village.',
      created_at: new Date(Date.now() - 86_400_000).toISOString(),
    },
  )
}

async function seedNeonDemo(client: Sql): Promise<void> {
  const email = 'demo@easetask.sn'
  const existing = (await client`
    SELECT id FROM users WHERE lower(email) = ${email} LIMIT 1
  `) as unknown as { id: string }[]
  if (existing.length > 0) return

  const hash = bcrypt.hashSync('demo1234', 10)
  const users = (await client`
    INSERT INTO users (name, email, password_hash)
    VALUES ('Awa Diop', ${email}, ${hash})
    RETURNING id
  `) as unknown as { id: string }[]
  const userId = users[0].id

  await client`
    INSERT INTO plans
      (user_id, name, crop, plot, region, soil, irrigation, area_ha, planting_date, budget, workers, notes)
    VALUES
      (${userId}, 'Maïs pluvial — champ Nord', 'mais', 'Champ Nord', 'Thiès', 'Limoneux', 'pluvial',
       2.5, ${shift(-35)}, 450000, 6, 'Parcelle labourée au tracteur, semences hybrides.'),
      (${userId}, 'Oignon contre-saison — bas-fond', 'oignon', 'Bas-fond', 'Niayes', 'Sableux', 'irrigue',
       0.8, ${shift(-20)}, 600000, 4, 'Irrigation par motopompe, accès au forage du village.')
  `
  console.log('[EaseTask] Compte de démonstration créé (demo@easetask.sn / demo1234).')
}

function normalizePlan(row: Record<string, unknown>): PlanRow {
  return {
    ...(row as unknown as PlanRow),
    area_ha: Number(row.area_ha),
    budget: Number(row.budget ?? 0),
    workers: Number(row.workers ?? 0),
    planting_date:
      row.planting_date instanceof Date
        ? row.planting_date.toISOString().slice(0, 10)
        : String(row.planting_date).slice(0, 10),
    created_at:
      row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  }
}

// ── Jetons à usage unique (réinitialisation, lien magique) ──────
const AUTH_TOKEN_TTL_MS: Record<string, number> = {
  magic: 15 * 60 * 1000,
  reset: 60 * 60 * 1000,
}

export const generateOpaqueToken = (): string => randomBytes(32).toString('hex')

export const hashOpaqueToken = (token: string): string =>
  createHash('sha256').update(token).digest('hex')

/** Horodatage du dernier changement de mot de passe (ms) — invalide les vieux JWT. */
export const passwordStamp = (user: UserRow | null): number =>
  new Date(user?.password_changed_at || 0).getTime()

export async function initDb(): Promise<void> {
  const url = process.env.DATABASE_URL?.trim()
  if (!url) {
    mode = 'memory'
    seedDemo()
    console.warn(
      '[EaseTask] DATABASE_URL absent — mode démo en mémoire activé (les données sont perdues au redémarrage).',
    )
    return
  }

  try {
    sql = neon(url)
    await sql`SELECT 1`
    const here = dirname(fileURLToPath(import.meta.url))
    let schema = ''
    try {
      schema = readFileSync(join(here, '..', 'db', 'schema.sql'), 'utf8')
    } catch {
      console.warn('[EaseTask] db/schema.sql absent de ce runtime — schéma supposé en place.')
    }
    const statements = schema
      .split(';')
      .map((statement) => statement.replace(/--.*$/gm, '').trim())
      .filter(Boolean)
    for (const statement of statements) {
      await sql.query(statement)
    }
    if (process.env.SEED_DEMO !== 'false') {
      await seedNeonDemo(sql)
    }
    mode = 'neon'
    console.log('[EaseTask] Connecté à Neon Postgres — schéma vérifié.')
  } catch (error) {
    console.error('[EaseTask] Connexion Neon impossible, bascule en mode démo mémoire.', error)
    sql = null
    mode = 'memory'
    seedDemo()
  }
}

export const store = {
  async createUser(name: string, email: string, passwordHash: string): Promise<UserRow> {
    if (mode === 'neon' && sql) {
      const rows = (await sql`
        INSERT INTO users (name, email, password_hash)
        VALUES (${name}, ${email}, ${passwordHash})
        RETURNING id, name, email, password_hash, created_at
      `) as unknown as UserRow[]
      return rows[0]
    }
    const user: UserRow = {
      id: randomUUID(),
      name,
      email,
      password_hash: passwordHash,
      created_at: new Date().toISOString(),
    }
    memory.users.push(user)
    return user
  },

  async findUserByEmail(email: string): Promise<UserRow | null> {
    if (mode === 'neon' && sql) {
      const rows = (await sql`
        SELECT id, name, email, password_hash, password_changed_at, created_at
        FROM users WHERE lower(email) = ${email.toLowerCase()} LIMIT 1
      `) as unknown as UserRow[]
      return rows[0] ?? null
    }
    return memory.users.find((user) => user.email.toLowerCase() === email.toLowerCase()) ?? null
  },

  async findUserById(id: string): Promise<UserRow | null> {
    if (mode === 'neon' && sql) {
      const rows = (await sql`
        SELECT id, name, email, password_hash, password_changed_at, created_at
        FROM users WHERE id = ${id} LIMIT 1
      `) as unknown as UserRow[]
      return rows[0] ?? null
    }
    return memory.users.find((user) => user.id === id) ?? null
  },

  /** Crée un jeton opaque à usage unique ; seul son SHA-256 est stocké. */
  async createAuthToken(userId: string, type: string): Promise<{ token: string; expiresAt: string }> {
    const token = generateOpaqueToken()
    const expiresAt = new Date(Date.now() + (AUTH_TOKEN_TTL_MS[type] ?? AUTH_TOKEN_TTL_MS.reset)).toISOString()
    const tokenHash = hashOpaqueToken(token)
    if (mode === 'neon' && sql) {
      await sql`
        INSERT INTO auth_tokens (user_id, type, token_hash, expires_at)
        VALUES (${userId}, ${type}, ${tokenHash}, ${expiresAt})
      `
    } else {
      memory.tokens.push({
        user_id: userId,
        type,
        token_hash: tokenHash,
        expires_at: expiresAt,
        used_at: null,
        created_at: new Date().toISOString(),
      })
    }
    return { token, expiresAt }
  },

  /** Consomme un jeton : renvoie l'utilisateur propriétaire, ou null s'il est mort/rejoué. */
  async consumeAuthToken(token: string, type: string): Promise<string | null> {
    const tokenHash = hashOpaqueToken(token)
    if (mode === 'neon' && sql) {
      const rows = (await sql`
        UPDATE auth_tokens
           SET used_at = now()
         WHERE token_hash = ${tokenHash}
           AND type = ${type}
           AND used_at IS NULL
           AND expires_at > now()
        RETURNING user_id
      `) as unknown as { user_id: string }[]
      return rows[0]?.user_id ?? null
    }
    const row = memory.tokens.find(
      (t) =>
        t.token_hash === tokenHash &&
        t.type === type &&
        !t.used_at &&
        new Date(t.expires_at).getTime() > Date.now(),
    )
    if (!row) return null
    row.used_at = new Date().toISOString()
    return row.user_id
  },

  /** Combien de jetons de reset dans la minute et sur 24 h (garde-fou anti-spam). */
  async resetThrottle(userId: string): Promise<{ minute: number; day: number }> {
    if (mode === 'neon' && sql) {
      const rows = (await sql`
        SELECT
          count(*) FILTER (WHERE created_at > now() - interval '60 seconds')::int AS minute,
          count(*) FILTER (WHERE created_at > now() - interval '24 hours')::int AS day
        FROM auth_tokens WHERE user_id = ${userId} AND type = 'reset'
      `) as unknown as { minute: number; day: number }[]
      return { minute: Number(rows[0]?.minute ?? 0), day: Number(rows[0]?.day ?? 0) }
    }
    const mine = memory.tokens.filter((t) => t.user_id === userId && t.type === 'reset')
    const now = Date.now()
    return {
      minute: mine.filter((t) => now - new Date(t.created_at).getTime() < 60_000).length,
      day: mine.filter((t) => now - new Date(t.created_at).getTime() < 86_400_000).length,
    }
  },

  /** Change le mot de passe et périme toutes les sessions ouvertes avant. */
  async updatePassword(userId: string, passwordHash: string): Promise<void> {
    if (mode === 'neon' && sql) {
      await sql`
        UPDATE users SET password_hash = ${passwordHash}, password_changed_at = now()
         WHERE id = ${userId}
      `
      return
    }
    const user = memory.users.find((u) => u.id === userId)
    if (!user) return
    user.password_hash = passwordHash
    user.password_changed_at = new Date().toISOString()
  },

  async listPlans(userId: string): Promise<PlanRow[]> {
    if (mode === 'neon' && sql) {
      const rows = (await sql`
        SELECT * FROM plans WHERE user_id = ${userId} ORDER BY created_at DESC
      `) as unknown as Record<string, unknown>[]
      return rows.map(normalizePlan)
    }
    return memory.plans
      .filter((plan) => plan.user_id === userId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
  },

  async getPlan(id: string, userId: string): Promise<PlanRow | null> {
    if (mode === 'neon' && sql) {
      const rows = (await sql`
        SELECT * FROM plans WHERE id = ${id} AND user_id = ${userId} LIMIT 1
      `) as unknown as Record<string, unknown>[]
      return rows[0] ? normalizePlan(rows[0]) : null
    }
    return (
      memory.plans.find((plan) => plan.id === id && plan.user_id === userId) ?? null
    )
  },

  async createPlan(userId: string, input: NewPlan): Promise<PlanRow> {
    if (mode === 'neon' && sql) {
      const rows = (await sql`
        INSERT INTO plans
          (user_id, name, crop, plot, region, soil, irrigation, area_ha, planting_date, budget, workers, notes)
        VALUES
          (${userId}, ${input.name}, ${input.crop}, ${input.plot}, ${input.region}, ${input.soil},
           ${input.irrigation}, ${input.area_ha}, ${input.planting_date}, ${input.budget},
           ${input.workers}, ${input.notes})
        RETURNING *
      `) as unknown as Record<string, unknown>[]
      return normalizePlan(rows[0])
    }
    const plan: PlanRow = {
      ...input,
      id: randomUUID(),
      user_id: userId,
      created_at: new Date().toISOString(),
    }
    memory.plans.push(plan)
    return plan
  },

  async deletePlan(id: string, userId: string): Promise<boolean> {
    if (mode === 'neon' && sql) {
      const rows = (await sql`
        DELETE FROM plans WHERE id = ${id} AND user_id = ${userId} RETURNING id
      `) as unknown as { id: string }[]
      return rows.length > 0
    }
    const index = memory.plans.findIndex((plan) => plan.id === id && plan.user_id === userId)
    if (index === -1) return false
    memory.plans.splice(index, 1)
    return true
  },
}

export { todayIso }
