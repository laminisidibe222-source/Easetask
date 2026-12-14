import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  BookOpen,
  LayoutDashboard,
  LogOut,
  Plus,
  Settings,
  Sprout,
  X,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { initials } from '../../lib/format'

type TabId = 'dossiers' | 'new'

const TABS: { id: TabId; to: string; label: string; short: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dossiers', to: '/app', label: 'Dossiers', short: 'Dossiers', icon: LayoutDashboard },
  { id: 'new', to: '/app/nouveau', label: 'Nouveau dossier', short: 'Nouveau', icon: Plus },
]

/**
 * Barre d'onglets mobile de l'espace connecté. Rendue une seule fois par `App`
 * pour que le menu ne disparaisse jamais pendant une navigation.
 */
export function MobileTabBar() {
  const { user, logout } = useAuth()
  const { pathname } = useLocation()
  const [sheet, setSheet] = useState(false)

  useEffect(() => setSheet(false), [pathname])

  useEffect(() => {
    if (!sheet) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSheet(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [sheet])

  if (!user) return null

  const active: TabId = pathname.startsWith('/app/nouveau') ? 'new' : 'dossiers'

  return (
    <>
      {/* panneau Réglages */}
      <div
        onClick={() => setSheet(false)}
        aria-hidden
        className={`fixed inset-0 z-40 bg-ink-950/40 backdrop-blur-[2px] transition-opacity duration-200 lg:hidden ${
          sheet ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Réglages"
        aria-hidden={!sheet}
        className={`fixed inset-x-0 bottom-0 z-50 max-h-[82vh] overflow-y-auto rounded-t-[26px] border-t border-sand-200 bg-white px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-3 transition-transform duration-300 ease-out lg:hidden ${
          sheet ? 'translate-y-0' : 'translate-y-full'
        }`}
        style={{ boxShadow: '0 -24px 60px -34px rgba(6,10,18,0.45)' }}
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-sand-300" />

        <div className="flex items-center justify-between">
          <h2 className="text-[0.95rem] font-semibold text-ink-900">Réglages</h2>
          <button
            type="button"
            onClick={() => setSheet(false)}
            aria-label="Fermer"
            className="grid size-9 place-items-center rounded-full text-ink-600 transition hover:bg-sand-100"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* compte */}
        <div className="mt-4 rounded-2xl bg-sand-50 p-3.5 ring-1 ring-sand-200">
          <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-ink-600/60">Votre compte</p>
          <div className="mt-2 flex items-center gap-2.5">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-400 text-[0.75rem] font-bold text-ink-950">
              {initials(user.name ?? '')}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[0.82rem] font-semibold text-ink-900">{user.name}</p>
              <p className="truncate text-[0.66rem] text-ink-600/70">{user.email}</p>
            </div>
          </div>
        </div>

        {/* raccourcis */}
        <div className="mt-2.5 overflow-hidden rounded-2xl ring-1 ring-sand-200">
          <Link
            to="/cultures"
            onClick={() => setSheet(false)}
            className="flex min-h-11 items-center gap-3 bg-white px-3.5 py-3 text-[0.85rem] font-medium text-ink-800 transition hover:bg-sand-50"
          >
            <Sprout className="size-4 text-brand-600" />
            Cultures
          </Link>
          <Link
            to="/guides"
            onClick={() => setSheet(false)}
            className="flex min-h-11 items-center gap-3 border-t border-sand-200 bg-white px-3.5 py-3 text-[0.85rem] font-medium text-ink-800 transition hover:bg-sand-50"
          >
            <BookOpen className="size-4 text-brand-600" />
            Guides
          </Link>
        </div>

        <button
          type="button"
          onClick={logout}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-ink-900 py-3 text-[0.85rem] font-semibold text-white transition hover:bg-ink-800 active:scale-[0.99]"
        >
          <LogOut className="size-4" />
          Se déconnecter
        </button>
      </div>

      {/* barre d'onglets fixe */}
      <nav
        aria-label="Menu de l’espace"
        className="fixed inset-x-0 bottom-0 z-30 lg:hidden print:hidden"
        style={{ paddingBottom: 'max(10px, env(safe-area-inset-bottom))' }}
      >
        <div className="mx-auto mb-2 flex max-w-[440px] items-center justify-around gap-1 rounded-[24px] border border-sand-200 bg-white/95 px-2.5 py-2 shadow-[0_18px_44px_-24px_rgba(6,10,18,0.35)] backdrop-blur-xl">
          {TABS.map(({ id, to, label, short, icon: Icon }) => {
            const on = active === id
            return (
              <Link
                key={id}
                to={to}
                aria-current={on ? 'page' : undefined}
                aria-label={label}
                className="flex min-w-0 flex-1 flex-col items-center gap-1 rounded-2xl px-1 py-1.5 transition-transform active:scale-[0.94]"
              >
                <span
                  className={`grid size-9 place-items-center rounded-full transition ${
                    on
                      ? 'text-ink-900 shadow-[inset_0_0_0_2px_#060a12]'
                      : 'text-ink-600/70'
                  }`}
                >
                  <Icon className="size-[17px]" strokeWidth={on ? 2.3 : 1.8} />
                </span>
                <span
                  className={`w-full truncate text-center text-[9px] font-semibold leading-none tracking-tight ${
                    on ? 'text-ink-900' : 'text-ink-600/60'
                  }`}
                >
                  {short}
                </span>
              </Link>
            )
          })}

          <button
            type="button"
            onClick={() => setSheet(true)}
            aria-current={sheet ? 'page' : undefined}
            aria-label="Réglages"
            aria-expanded={sheet}
            className="flex min-w-0 flex-1 flex-col items-center gap-1 rounded-2xl px-1 py-1.5 transition-transform active:scale-[0.94]"
          >
            <span
              className={`grid size-9 place-items-center rounded-full transition ${
                sheet ? 'text-ink-900 shadow-[inset_0_0_0_2px_#060a12]' : 'text-ink-600/70'
              }`}
            >
              <Settings className="size-[17px]" strokeWidth={sheet ? 2.3 : 1.8} />
            </span>
            <span
              className={`w-full truncate text-center text-[9px] font-semibold leading-none tracking-tight ${
                sheet ? 'text-ink-900' : 'text-ink-600/60'
              }`}
            >
              Réglages
            </span>
          </button>
        </div>
      </nav>
    </>
  )
}

export default MobileTabBar
