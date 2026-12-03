import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowLeft, ArrowRight, Loader2, Mail } from 'lucide-react'
import { AuthShell } from '../components/AuthShell'
import { api } from '../lib/api'

/**
 * « Mot de passe oublié ». La réponse est toujours la même, que l'adresse
 * existe ou non : impossible d'utiliser ce formulaire comme annuaire clients.
 */
export function Forgot() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [devLink, setDevLink] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    const trimmed = email.trim().toLowerCase()
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(trimmed)) {
      setError('Adresse e-mail invalide.')
      return
    }
    setSubmitting(true)
    try {
      const result = await api.forgotPassword(trimmed)
      setDevLink(result.devLink ?? null)
      setSent(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demande impossible pour le moment.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      title={sent ? 'Vérifiez votre boîte.' : 'Mot de passe oublié ?'}
      subtitle={
        sent
          ? 'Si un compte existe pour cette adresse, un lien vient de partir. Il ne sert qu’une fois et expire dans 60 minutes.'
          : 'Entrez l’adresse de votre compte : nous vous envoyons un lien pour en choisir un nouveau.'
      }
      footer={
        <Link to="/connexion" className="link inline-flex min-h-11 items-center px-1">
          Revenir à la connexion
        </Link>
      }
    >
      <button
        type="button"
        onClick={() => navigate('/connexion')}
        className="mb-4 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-sand-200 px-3.5 text-[0.78rem] font-semibold text-ink-700 transition hover:bg-sand-100"
      >
        <ArrowLeft className="size-3.5" /> Retour
      </button>

      {error && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {sent ? (
        <div className="space-y-3 text-sm leading-relaxed text-ink-700">
          <p>
            Rien après deux minutes ? Regardez les indésirables, puis l’orthographe de{' '}
            <strong>{email.trim().toLowerCase()}</strong>.
          </p>
          {devLink && (
            <p className="rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2.5 text-xs">
              Mode développement —{' '}
              <a href={devLink} className="font-semibold underline">
                ouvrir le lien de réinitialisation
              </a>
            </p>
          )}
          <button
            type="button"
            onClick={() => {
              setSent(false)
              setDevLink(null)
            }}
            className="link"
          >
            Utiliser une autre adresse
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="label">
              Adresse e-mail
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-600/60" />
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="vous@exemple.com"
                className="input pl-10"
              />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full !py-3">
            {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
            {submitting ? 'Envoi…' : 'Recevoir le lien'}
            {!submitting && <ArrowRight className="size-4" />}
          </button>
        </form>
      )}
    </AuthShell>
  )
}
