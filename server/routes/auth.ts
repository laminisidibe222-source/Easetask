import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { store, dbMode } from '../store.js'
import { sendMail } from '../mail.js'
import {
  clearSessionCookie,
  setSessionCookie,
  signSession,
  type AuthedRequest,
} from '../auth.js'

const router = Router()

const MIN_PASSWORD_LEN = 6

/** Base URL publique, utilisée dans les liens envoyés par e-mail. */
const appBaseUrl = () =>
  process.env.APP_URL?.trim() ||
  process.env.VITE_APP_URL?.trim() ||
  'http://localhost:5173'

/** En développement seulement, le lien est renvoyé dans la réponse. */
const devLinksEnabled = () =>
  process.env.AUTH_DEV_EXPOSE_LINKS === 'true' || process.env.NODE_ENV !== 'production'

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


// ── Mot de passe oublié : émet un lien à usage unique ─────────────
router.post('/reset', async (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase()
  if (!EMAIL_RE.test(email)) {
    res.status(400).json({ error: 'Adresse e-mail invalide.' })
    return
  }

  const user = await store.findUserByEmail(email)
  // Anti-spam adossé à la base : un lien par minute et par compte, cinq par 24 h.
  // Une demande trop rapprochée répond 200 sans créer de jeton.
  const throttle = user ? await store.resetThrottle(user.id) : null
  const allowed = !!user && !!throttle && throttle.minute === 0 && throttle.day < 5

  if (user && allowed) {
    const { token } = await store.createAuthToken(user.id, 'reset')
    const link = `${appBaseUrl()}/update-password?token=${encodeURIComponent(token)}`

    const text = [
      'Bonjour,',
      '',
      'Quelqu’un a demandé à réinitialiser le mot de passe de votre compte EaseTask.',
      'Ouvrez ce lien dans les 60 minutes :',
      link,
      '',
      'Le lien ne sert qu’une fois. Si vous n’êtes pas à l’origine de la demande, ignorez cet e-mail :',
      'votre mot de passe actuel reste valable.',
      '',
      '— EaseTask',
    ].join('\n')

    const html = `<!doctype html><html lang="fr"><body style="margin:0;padding:28px 16px;background:#F3F6F1;font-family:Inter,Arial,sans-serif;color:#15251C">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;background:#fff;border:1px solid rgba(21,37,28,.10);border-radius:18px;overflow:hidden">
    <tr><td style="padding:22px 26px 0"><p style="margin:0;font:600 11px/1 monospace;letter-spacing:.18em;text-transform:uppercase;color:#2F6B4F">EaseTask</p>
      <h1 style="margin:10px 0 0;font:700 23px/1.2 Georgia,serif">Réinitialiser votre mot de passe</h1></td></tr>
    <tr><td style="padding:14px 26px 0;font-size:14px;line-height:1.6;color:rgba(21,37,28,.72)">
      <p style="margin:0 0 12px">Quelqu’un a demandé un nouveau mot de passe. Ce lien ne sert qu’une fois et expire dans <strong>60 minutes</strong>.</p>
      <p style="margin:18px 0"><a href="${link}" style="display:inline-block;background:#2F6B4F;color:#fff;text-decoration:none;font-weight:700;font-size:14px;padding:13px 20px;border-radius:12px">Choisir un nouveau mot de passe</a></p>
      <p style="margin:0;font-size:12px;word-break:break-all;color:#2F6B4F">${link}</p>
      <p style="margin:18px 0 0;font-size:12.5px;color:rgba(21,37,28,.55)">Vous n’avez rien demandé ? Ignorez cet e-mail : rien n’est modifié.</p>
    </td></tr></table></body></html>`

    try {
      await sendMail({ to: email, subject: 'Réinitialiser votre mot de passe EaseTask', text, html })
    } catch (err) {
      console.error('[EaseTask] envoi impossible :', String(err).slice(0, 200))
    }

    if (devLinksEnabled()) {
      res.json({ ok: true, devLink: link })
      return
    }
  }

  // Réponse identique que l'adresse existe ou non : pas d'annuaire clients.
  res.json({ ok: true })
})

// ── Nouveau mot de passe : consomme le jeton, périme les sessions ─
router.post('/update-password', async (req, res) => {
  const password = String(req.body?.password ?? '')
  const token = String(req.body?.token ?? '').trim()

  if (password.length < MIN_PASSWORD_LEN) {
    res.status(400).json({ error: 'Le mot de passe doit contenir au moins 6 caractères.' })
    return
  }
  if (!token) {
    res.status(400).json({ error: 'Lien incomplet : rouvrez le lien reçu par e-mail.' })
    return
  }

  const userId = await store.consumeAuthToken(token, 'reset')
  if (!userId) {
    res.status(400).json({ error: 'Ce lien a expiré ou a déjà servi.' })
    return
  }

  await store.updatePassword(userId, await bcrypt.hash(password, 10))
  const user = await store.findUserById(userId)
  if (!user) {
    res.status(400).json({ error: 'Compte introuvable.' })
    return
  }

  setSessionCookie(res, signSession({ id: user.id, name: user.name, email: user.email }))
  res.json({ user: { id: user.id, name: user.name, email: user.email }, mode: dbMode() })
})

router.post('/logout', (_req, res) => {
  clearSessionCookie(res)
  res.json({ ok: true })
})

router.get('/me', (req: AuthedRequest, res) => {
  res.json({ user: req.user ?? null, mode: dbMode() })
})

export default router
