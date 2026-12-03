import jwt from 'jsonwebtoken'
import type { NextFunction, Request, Response } from 'express'
import { passwordStamp, store } from './store.js'

export const COOKIE_NAME = 'easetask_session'
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000

export interface SessionUser {
  id: string
  name: string
  email: string
}

export interface AuthedRequest extends Request {
  user?: SessionUser
}

const secret = () =>
  process.env.JWT_SECRET?.trim() || 'easetask-dev-secret-change-me-in-production'

export function signSession(user: SessionUser): string {
  // `pca` = date (ms) du changement de mot de passe au moment de l'émission.
  return jwt.sign({ name: user.name, email: user.email, pca: Date.now() }, secret(), {
    subject: user.id,
    expiresIn: '7d',
  })
}

export function setSessionCookie(res: Response, token: string): void {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: MAX_AGE_MS,
    path: '/',
  })
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(COOKIE_NAME, { path: '/' })
}

function readToken(req: Request): string | null {
  const header = req.headers.authorization
  if (header?.startsWith('Bearer ')) return header.slice(7)
  const cookies = (req as Request & { cookies?: Record<string, string> }).cookies
  return cookies?.[COOKIE_NAME] ?? null
}

export async function attachUser(req: AuthedRequest, _res: Response, next: NextFunction) {
  const token = readToken(req)
  if (!token) return next()

  try {
    const payload = jwt.verify(token, secret()) as jwt.JwtPayload
    if (!payload.sub) return next()
    const user = await store.findUserById(payload.sub)
    if (!user) return next()
    // Un mot de passe réinitialisé périme tous les jetons émis avant : un cookie
    // volé ne survit pas au changement.
    if (typeof payload.pca !== 'number' || payload.pca < passwordStamp(user)) return next()
    req.user = { id: user.id, name: user.name, email: user.email }
  } catch {
    // token invalide ou expiré : on continue en anonyme
  }
  next()
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    res.status(401).json({ error: 'Authentification requise.' })
    return
  }
  next()
}
