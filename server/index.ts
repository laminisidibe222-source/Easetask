import 'dotenv/config'
import express, { type ErrorRequestHandler } from 'express'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import authRoutes from './routes/auth'
import planRoutes from './routes/plans'
import { attachUser, requireAuth } from './auth'
import { dbMode, initDb } from './store'
import { publicCatalog } from './catalog'

const here = dirname(fileURLToPath(import.meta.url))
const PORT = Number(process.env.PORT) || 8787

const app = express()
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

async function start() {
  await initDb()
  app.listen(PORT, () => {
    console.log(`[EaseTask] API prête sur http://localhost:${PORT} (mode: ${dbMode()})`)
    if (!existsSync(dist)) {
      console.log('[EaseTask] Front en développement : http://localhost:5173')
    }
  })
}

start().catch((error) => {
  console.error('[EaseTask] Démarrage impossible.', error)
  process.exit(1)
})
