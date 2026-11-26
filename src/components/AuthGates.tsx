import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Logo } from './Logo'

/**
 * Quiet screen shown while the session is being resolved. It also stops a
 * signed-in visitor from ever seeing the marketing page flash before the
 * redirect to the app.
 */
export function AuthSplash({ label = 'Ouverture de votre espace…' }: { label?: string }) {
  return (
    <div className="grid min-h-screen place-items-center bg-sand-50 px-6">
      <div className="flex flex-col items-center gap-4 text-center">
        <Logo />
        <p className="flex items-center gap-2 text-sm font-medium text-ink-600">
          <Loader2 className="size-4 animate-spin text-brand-500" />
          {label}
        </p>
      </div>
    </div>
  )
}

/** Same-origin app path only, so `?next=` state can never leave the product. */
const safeAppPath = (value: unknown) =>
  typeof value === 'string' && value.startsWith('/app') ? value : '/app'

/**
 * Routes that exist only for signed-out visitors: the landing page, login and
 * registration. A signed-in user is sent straight into the app instead of
 * being dropped back into the marketing funnel.
 */
export function GuestRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <AuthSplash />

  if (user) {
    const from = (location.state as { from?: string } | null)?.from
    return <Navigate to={safeAppPath(from)} replace />
  }

  return <>{children}</>
}
