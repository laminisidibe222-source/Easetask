import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { app, ensureReady } from './app.js'
import { dbMode } from './store.js'

const here = dirname(fileURLToPath(import.meta.url))
const PORT = Number(process.env.PORT) || 8787

async function start() {
  await ensureReady()
  app.listen(PORT, () => {
    console.log(`[EaseTask] API prête sur http://localhost:${PORT} (mode: ${dbMode()})`)
    if (!existsSync(join(here, '..', 'dist'))) {
      console.log('[EaseTask] Front en développement : http://localhost:5173')
    }
  })
}

start().catch((error) => {
  console.error('[EaseTask] Démarrage impossible.', error)
  process.exit(1)
})
