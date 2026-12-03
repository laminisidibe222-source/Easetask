import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2, Lock } from 'lucide-react'
import { AuthShell } from '../components/AuthShell'
import { api } from '../lib/api'

/**
 * Page ouverte depuis l'e-mail. Le jeton ne vit que dans l'URL et ne sert
 * qu'une fois ; la session est ensuite déjà ouverte par le serveur.
 */
export function Reset() {
  const [params] = useSearchParams()
  const token = params.get('token') || ''

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    if (!token) return setError('Lien incomplet : rouvrez le lien reçu par e-mail.')
    if (password.length < 6) return setError('Le mot de passe doit faire au moins 6 caractères.')
    if (password !== confirm) return setError('Les deux mots de passe ne sont pas identiques.')

    setSubmitting(true)
    try {
      await api.resetPassword(token, password)
      // Le cookie de session est déjà posé : un rechargement repart de la session neuve.
      window.location.replace('/app')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Changement impossible.')
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      title="Nouveau mot de passe."
      subtitle="Choisissez-le long plutôt que compliqué : 6 caractères minimum, et toutes vos sessions ouvertes seront fermées."
      footer={
        <Link to="/connexion" className="link inline-flex min-h-11 items-center px-1">
          Revenir à la connexion
        </Link>
      }
    >
      {!token && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>Lien incomplet : rouvrez le lien reçu par e-mail.</span>
        </div>
      )}

      {error && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="password" className="label">
            Nouveau mot de passe
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-600/60" />
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              className="input pl-10 pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-600/70 transition hover:text-ink-900"
              aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="confirm" className="label">
            Confirmer le mot de passe
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-600/60" />
            <input
              id="confirm"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={6}
              autoComplete="new-password"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              placeholder="••••••••"
              className="input pl-10 pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-600/70 transition hover:text-ink-900"
              aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting || !token}
          className="btn-primary w-full !py-3"
        >
          {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
          {submitting ? 'Enregistrement…' : 'Enregistrer et entrer'}
          {!submitting && <ArrowRight className="size-4" />}
        </button>
      </form>
    </AuthShell>
  )
}
