import 'dotenv/config'
import { dbMode, initDb } from './store.js'

async function main() {
  await initDb()
  console.log(`[EaseTask] Schéma prêt (mode: ${dbMode()}).`)
  if (dbMode() === 'memory') {
    console.log(
      'Astuce : renseignez DATABASE_URL dans .env avec votre chaîne Neon pour activer Postgres.',
    )
  }
  process.exit(0)
}

main().catch((error) => {
  console.error('[EaseTask] Initialisation impossible.', error)
  process.exit(1)
})
