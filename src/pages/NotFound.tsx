import { Link } from 'react-router-dom'
import { ArrowLeft, Sprout } from 'lucide-react'
import { Logo } from '../components/Logo'

export function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-sand-50 px-4">
      <div className="w-full max-w-md text-center">
        <Logo compact />
        <span className="mx-auto mt-10 grid size-20 place-items-center rounded-[2rem] bg-brand-50 text-brand-600">
          <Sprout className="size-10" />
        </span>
        <p className="mt-6 font-display text-5xl font-extrabold text-ink-900">404</p>
        <h1 className="mt-2 font-display text-xl font-bold text-ink-900">
          Cette parcelle n’existe pas
        </h1>
        <p className="mt-2 text-sm text-ink-600">
          La page que vous cherchez a peut-être été déplacée ou supprimée.
        </p>
        <Link to="/" className="btn-primary mt-6">
          <ArrowLeft className="size-4" />
          Retour à l’accueil
        </Link>
      </div>
    </div>
  )
}
