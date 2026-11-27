import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Plus,
  Sparkles,
  Sprout,
  UserPlus,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { initials } from '../lib/format'
import { Logo } from './Logo'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-600 hover:bg-sand-100 hover:text-ink-900'
  }`

const drawerLinkClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-[0.92rem] font-semibold transition ${
    isActive
      ? 'bg-ink-900 text-white'
      : 'text-ink-700 hover:bg-sand-100 hover:text-ink-900'
  }`

const GUEST_SECTIONS = [
  { to: '/#fonctionnalites', label: 'Fonctionnalités', icon: Sparkles },
  { to: '/#fonctionnement', label: 'Comment ça marche', icon: CalendarDays },
  { to: '/#cultures', label: 'Cultures', icon: Sprout },
  { to: '/guides', label: 'Guides', icon: Sparkles },
]

export function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const hamburgerRef = useRef<HTMLButtonElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  // Referme le tiroir à chaque changement de route ou d'ancre.
  useEffect(() => {
    setOpen(false)
  }, [location.pathname, location.hash])

  // Verrouille le défilement de la page et gère la touche Échap.
  useEffect(() => {
    if (!open) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  // Le tiroir n'existe pas au-delà du point de rupture : on le referme.
  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)')
    const onChange = () => {
      if (query.matches) setOpen(false)
    }
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (open) closeRef.current?.focus()
    else hamburgerRef.current?.focus({ preventScroll: true })
  }, [open])

  const handleLogout = async () => {
    setOpen(false)
    await logout()
    navigate('/connexion', { replace: true })
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-sand-200/80 bg-sand-50/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Logo />

          <nav className="hidden items-center gap-1 nav:flex">
            {user ? (
              <NavLink to="/app" end className={linkClass}>
                Dossiers
              </NavLink>
            ) : (
              GUEST_SECTIONS.map(({ to, label }) => (
                <Link
                  key={to}
                  to={to}
                  className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-ink-600 transition hover:bg-sand-100 hover:text-ink-900"
                >
                  {label}
                </Link>
              ))
            )}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            {user ? (
              <>
                <div className="hidden items-center gap-2 rounded-full border border-sand-200 bg-white py-1 pl-1 pr-1.5 nav:flex">
                  <span className="grid size-7 place-items-center rounded-full bg-brand-500 text-[0.7rem] font-bold text-white">
                    {initials(user.name)}
                  </span>
                  <span className="max-w-28 truncate text-xs font-semibold text-ink-800">
                    {user.name.split(' ')[0]}
                  </span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    title="Se déconnecter"
                    aria-label="Se déconnecter"
                    className="grid size-7 place-items-center rounded-full text-ink-600 transition hover:bg-sand-100 hover:text-ink-900"
                  >
                    <LogOut className="size-3.5" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/connexion" className="btn-ghost hidden whitespace-nowrap sm:inline-flex">
                  Se connecter
                </Link>
                <Link to="/inscription" className="btn-primary whitespace-nowrap">
                  <span className="hidden sm:inline">Créer un compte</span>
                  <span className="sm:hidden">Commencer</span>
                </Link>
              </>
            )}

            <button
              ref={hamburgerRef}
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Ouvrir le menu"
              aria-expanded={open}
              aria-controls="menu-mobile"
              className="grid size-10 shrink-0 place-items-center rounded-xl border border-sand-200 bg-white text-ink-800 transition hover:bg-sand-100 nav:hidden"
            >
              <Menu className="size-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Tiroir mobile — même comportement que la référence : panneau glissant + voile flouté */}
      <div
        className={`fixed inset-0 z-50 nav:hidden ${open ? '' : 'pointer-events-none'}`}
        aria-hidden={!open}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label="Fermer le menu"
          onClick={() => setOpen(false)}
          className={`absolute inset-0 h-full w-full cursor-default bg-ink-950/45 backdrop-blur-sm transition-opacity duration-300 ${
            open ? 'opacity-100' : 'opacity-0'
          }`}
        />

        <aside
          id="menu-mobile"
          role="dialog"
          aria-modal="true"
          aria-label="Menu principal"
          inert={!open}
          className={`absolute inset-y-0 left-0 flex w-[19rem] max-w-[86vw] flex-col bg-white shadow-lift transition-transform duration-300 ease-out ${
            open ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between border-b border-sand-200 px-4 py-3">
            <Logo compact />
            <button
              ref={closeRef}
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fermer le menu"
              className="grid size-9 place-items-center rounded-xl bg-sand-100 text-ink-700 transition hover:bg-sand-200 hover:text-ink-900"
            >
              <X className="size-5" />
            </button>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
            {user ? (
              <>
                <p className="px-3 pb-1 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-ink-600">
                  Mon espace
                </p>
                <NavLink to="/app" end className={drawerLinkClass}>
                  <LayoutDashboard className="size-4.5" />
                  Dossiers
                </NavLink>
                <NavLink to="/app/nouveau" className={drawerLinkClass}>
                  <Plus className="size-4.5" />
                  Nouveau dossier
                </NavLink>
              </>
            ) : (
              <>
                <p className="px-3 pb-1 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-ink-600">
                  Découvrir
                </p>
                {GUEST_SECTIONS.map(({ to, label, icon: Icon }) => (
                  <Link key={to} to={to} className={drawerLinkClass({ isActive: false })}>
                    <Icon className="size-4.5" />
                    {label}
                  </Link>
                ))}
              </>
            )}
          </nav>

          <div className="border-t border-sand-200 p-4">
            {user ? (
              <>
                <div className="flex items-center gap-3 rounded-2xl bg-sand-50 p-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-500 text-xs font-bold text-white">
                    {initials(user.name)}
                  </span>
                  <div className="min-w-0 leading-tight">
                    <p className="truncate text-sm font-semibold text-ink-900">{user.name}</p>
                    <p className="truncate text-xs text-ink-600">{user.email}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn-danger mt-3 w-full"
                >
                  <LogOut className="size-4" />
                  Se déconnecter
                </button>
              </>
            ) : (
              <>
                <Link to="/inscription" className="btn-primary w-full">
                  Créer un compte
                  <ArrowRight className="size-4" />
                </Link>
                <Link to="/connexion" className="btn-ghost mt-2 w-full">
                  <LogIn className="size-4" />
                  Se connecter
                </Link>
                <Link
                  to="/connexion?demo=1"
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-brand-700 transition hover:bg-brand-50"
                >
                  <UserPlus className="size-4" />
                  Explorer la démo
                </Link>
              </>
            )}
          </div>
        </aside>
      </div>
    </>
  )
}
