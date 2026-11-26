import { Navigate, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useAuth } from '../context/AuthContext'
import { AuthSplash } from './AuthGates'

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <AuthSplash />

  if (!user) {
    const from = `${location.pathname}${location.search}${location.hash}`
    return <Navigate to="/connexion" replace state={{ from }} />
  }

  return <>{children}</>
}
