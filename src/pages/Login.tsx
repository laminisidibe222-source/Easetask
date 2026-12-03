import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react'
import { AuthShell } from '../components/AuthShell'
import { useAuth } from '../context/AuthContext'

export function Login() {
  const { login, mode } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const demo = params.get('demo') === '1'

  const [email, setEmail] = useState(demo ? 'demo@easetask.sn' : '')
  const [password, setPassword] = useState(demo ? 'demo1234' : '')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const from = (location.state as { from?: string } | null)?.from ?? '/app'

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await login(email, password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connexion impossible.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      title="Bon retour."
      subtitle="Connectez-vous pour retrouver vos dossiers de récolte."
      footer={
        <>
          <p>
            Pas encore de compte ?{' '}
            <Link to="/inscription" className="link">
              Créer un compte
            </Link>
          </p>
          <p className="mt-2">
            Mot de passe oublié ?{' '}
            <Link to="/mot-de-passe-oublie" className="link">
              Recevoir un lien
            </Link>
          </p>
          <Link
            to="/connexion?demo=1"
            className="mt-3 inline-flex min-h-9 items-center justify-center rounded-full border border-sand-200 px-4 text-[0.78rem] font-semibold text-brand-700 transition hover:bg-brand-50"
          >
            Explorer la démo
          </Link>
        </>
      }
    >
      {demo && (
        <div className="mb-5 rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3 text-xs leading-relaxed text-brand-800">
          <p className="font-semibold">Compte de démonstration pré-rempli</p>
          <p className="mt-0.5">
            {mode === 'neon'
              ? 'Identifiants : demo@easetask.sn / demo1234'
              : 'La démo fonctionne en mode local. Connectez-vous pour explorer deux parcelles déjà remplies.'}
          </p>
        </div>
      )}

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

        <div>
          <label htmlFor="password" className="label">
            Mot de passe
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-600/60" />
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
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

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button type="submit" disabled={submitting} className="btn-primary w-full !py-3">
          {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
          {submitting ? 'Connexion…' : 'Se connecter'}
        </button>
      </form>
    </AuthShell>
  )
}
