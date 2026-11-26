import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { store, dbMode } from '../store.js'
import {
  clearSessionCookie,
  setSessionCookie,
  signSession,
  type AuthedRequest,
} from '../auth.js'

const router = Router()

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

router.post('/register', async (req, res) => {
  const name = String(req.body?.name ?? '').trim()
  const email = String(req.body?.email ?? '').trim().toLowerCase()
  const password = String(req.body?.password ?? '')

  if (name.length < 2) {
    res.status(400).json({ error: 'Indiquez votre nom complet.' })
    return
  }
  if (!EMAIL_RE.test(email)) {
    res.status(400).json({ error: 'Adresse e-mail invalide.' })
    return
  }
  if (password.length < 6) {
    res.status(400).json({ error: 'Le mot de passe doit contenir au moins 6 caractères.' })
    return
  }

  const existing = await store.findUserByEmail(email)
  if (existing) {
    res.status(409).json({ error: 'Un compte existe déjà avec cette adresse e-mail.' })
    return
  }

  const passwordHash = await bcrypt.hash(password, 10)
  const user = await store.createUser(name, email, passwordHash)
  const session = { id: user.id, name: user.name, email: user.email }
  setSessionCookie(res, signSession(session))
  res.status(201).json({ user: session, mode: dbMode() })
})

router.post('/login', async (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase()
  const password = String(req.body?.password ?? '')

  if (!EMAIL_RE.test(email) || password.length === 0) {
    res.status(400).json({ error: 'E-mail et mot de passe requis.' })
    return
  }

  const user = await store.findUserByEmail(email)
  if (!user) {
    res.status(401).json({ error: 'E-mail ou mot de passe incorrect.' })
    return
  }

  const valid = await bcrypt.compare(password, user.password_hash)
  if (!valid) {
    res.status(401).json({ error: 'E-mail ou mot de passe incorrect.' })
    return
  }

  const session = { id: user.id, name: user.name, email: user.email }
  setSessionCookie(res, signSession(session))
  res.json({ user: session, mode: dbMode() })
})

router.post('/logout', (_req, res) => {
  clearSessionCookie(res)
  res.json({ ok: true })
})

router.get('/me', (req: AuthedRequest, res) => {
  res.json({ user: req.user ?? null, mode: dbMode() })
})

export default router
