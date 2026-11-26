import type { IncomingMessage, ServerResponse } from 'node:http'
import { app, ensureReady } from '../server/app.js'

let booted: Promise<void> | null = null

/**
 * Vercel entry point: every /api/* request is rewritten here (vercel.json) and
 * handed to the same Express app the local server uses.
 */
export default async function handler(req: IncomingMessage, res: ServerResponse) {
  booted ??= ensureReady()
  await booted
  return app(req as never, res as never)
}
