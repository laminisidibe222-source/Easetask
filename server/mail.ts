/**
 * E-mail transactionnel sans dépendance obligatoire.
 *
 * Le transport est choisi dans l'environnement, dans cet ordre :
 *   RESEND_API_KEY  → Resend (exige un DOMAINE vérifié)
 *   BREVO_API_KEY   → Brevo (un simple EXPÉDITEUR vérifié suffit, pas de domaine)
 *   SMTP_URL        → SMTP simple (Gmail + mot de passe d'application, etc.)
 *   sinon           → console (développement : le message part dans les logs)
 */
import crypto from 'node:crypto'

const FROM = () => process.env.MAIL_FROM || 'EaseTask <onboarding@resend.dev>'

export function mailTransport(): 'resend' | 'brevo' | 'smtp' | 'console' {
  if (process.env.RESEND_API_KEY) return 'resend'
  if (process.env.BREVO_API_KEY) return 'brevo'
  if (process.env.SMTP_URL) return 'smtp'
  return 'console'
}

export const canSendMail = () => mailTransport() !== 'console'

interface Message {
  to: string
  subject: string
  text: string
  html: string
}

async function viaResend({ to, subject, text, html }: Message): Promise<void> {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from: FROM(), to: [to], subject, text, html }),
  })
  if (!res.ok) throw new Error(`Resend ${res.status} : ${(await res.text()).slice(0, 200)}`)
}

async function viaBrevo({ to, subject, text, html }: Message): Promise<void> {
  const from = FROM()
  const m = /^(.*)<(.+)>$/.exec(from)
  const sender = m
    ? { name: m[1].trim().replace(/^"|"$/g, ''), email: m[2].trim() }
    : { email: from }
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': process.env.BREVO_API_KEY as string,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      sender,
      to: [{ email: to }],
      subject,
      textContent: text,
      htmlContent: html,
    }),
  })
  if (!res.ok) throw new Error(`Brevo ${res.status} : ${(await res.text()).slice(0, 200)}`)
}

async function viaSmtp({ to, subject, text, html }: Message): Promise<void> {
  // Import paresseux : nodemailer reste optionnel (npm i nodemailer si SMTP_URL).
  const mod = (await import('nodemailer' as string)) as unknown as {
    default: { createTransport: (url: string) => { sendMail: (m: unknown) => Promise<unknown> } }
  }
  const transport = mod.default.createTransport(process.env.SMTP_URL as string)
  await transport.sendMail({ from: FROM(), to, subject, text, html })
}

export async function sendMail(message: Message): Promise<void> {
  const transport = mailTransport()
  if (transport === 'resend') return viaResend(message)
  if (transport === 'brevo') return viaBrevo(message)
  if (transport === 'smtp') return viaSmtp(message)
  console.info(
    `[mail:console] to=${message.to} subject=${JSON.stringify(message.subject)}\n${message.text}`,
  )
}

/** Empreinte d'IP salée — on ne stocke jamais l'adresse en clair. */
export function ipHash(req: { headers?: Record<string, unknown>; socket?: { remoteAddress?: string } }): string {
  const raw =
    String(req.headers?.['x-forwarded-for'] ?? '')
      .split(',')[0]
      .trim() ||
    req.socket?.remoteAddress ||
    'unknown'
  return crypto
    .createHash('sha256')
    .update(`${raw}:${process.env.JWT_SECRET ?? ''}`)
    .digest('hex')
    .slice(0, 32)
}
