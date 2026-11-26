import 'dotenv/config'
import express, { type ErrorRequestHandler } from 'express'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import authRoutes from './routes/auth.js'
import planRoutes from './routes/plans.js'
import { attachUser, requireAuth } from './auth.js'
import { dbMode, initDb } from './store.js'
import { publicCatalog } from './catalog.js'

const here = dirname(fileURLToPath(import.meta.url))

export const app = express()
app.disable('x-powered-by')
app.use(cors({ origin: true, credentials: true }))
app.use(express.json({ limit: '200kb' }))
app.use(cookieParser())

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'easetask', mode: dbMode(), time: new Date().toISOString() })
})

app.get('/api/catalog', (_req, res) => {
  res.json({ crops: publicCatalog() })
})

app.use('/api', attachUser)
app.use('/api/auth', authRoutes)
app.use('/api/plans', requireAuth, planRoutes)

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Route API inconnue.' })
})

/* Only used by `npm start`; on Vercel the static build is served by the CDN. */
const dist = join(here, '..', 'dist')
if (existsSync(dist)) {
  app.use(express.static(dist))
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) return next()
    res.sendFile(join(dist, 'index.html'))
  })
}

const onError: ErrorRequestHandler = (error, _req, res, _next) => {
  console.error('[EaseTask]', error)
  if (res.headersSent) return
  res.status(500).json({ error: 'Une erreur interne est survenue. Réessayez.' })
}

app.use(onError)

let ready: Promise<void> | null = null

/** Runs the database bootstrap once per process (or per lambda instance). */
export const ensureReady = (): Promise<void> => {
  ready ??= initDb().catch((error) => {
    console.error('[EaseTask] Initialisation impossible.', error)
  })
  return ready
}

export default app
