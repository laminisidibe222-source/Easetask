import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { LayoutDashboard, LogOut, Menu, Plus, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { initials } from '../../lib/format'
import { Logo } from '../Logo'

type Section = 'dossiers' | 'new'

const NAV: { id: Section; to: string; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dossiers', to: '/app', label: 'Dossiers', icon: LayoutDashboard },
  { id: 'new', to: '/app/nouveau', label: 'Nouveau dossier', icon: Plus },
]

/**
 * App frame: deep-green sidebar with labels and the account card, light working
 * area beside it. On phones the sidebar becomes a drawer that opens from the
 * same side as the menu button (top-left).
 */
export function AppShell({
  active,
  header,
  children,
}: {
  active: Section
  header?: ReactNode
  children: ReactNode
}) {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)
  const burgerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => setOpen(false), [location.pathname])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  useEffect(() => {
    if (!open) burgerRef.current?.focus({ preventScroll: true })
  }, [open])

  const SidebarBody = ({ onNavigate }: { onNavigate?: () => void }) => (
    <>
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="scale-[0.92] origin-left">
          <Logo light />
        </div>
        {onNavigate && (
          <button
            ref={closeRef}
            type="button"
            onClick={onNavigate}
            aria-label="Fermer le menu"
            className="grid size-10 place-items-center rounded-xl bg-white/10 text-white transition hover:bg-white/20"
          >
            <X className="size-5" />
          </button>
        )}
      </div>

      <p className="mt-7 px-3 text-[0.6rem] font-bold uppercase tracking-[0.18em] text-white/40">
        Menu
      </p>
      <nav className="mt-2 flex flex-col gap-1">
        {NAV.map(({ id, to, label, icon: Icon }) => {
          const on = active === id
          return (
            <Link
              key={id}
              to={to}
              onClick={onNavigate}
              aria-current={on ? 'page' : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-[0.88rem] font-semibold transition ${
                on
                  ? 'bg-white/15 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]'
                  : 'text-white/60 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span
                className={`grid size-7 place-items-center rounded-full ${
                  on ? 'bg-brand-400 text-ink-950' : 'bg-white/10 text-white/70'
                }`}
              >
                <Icon className="size-4" />
              </span>
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto pt-6">
        <p className="px-3 text-[0.6rem] font-bold uppercase tracking-[0.18em] text-white/40">
          Votre compte
        </p>
        <div className="mt-2 flex items-center gap-2.5 rounded-2xl bg-white/5 p-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-400 text-[0.72rem] font-bold text-ink-950">
            {initials(user?.name ?? '')}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[0.78rem] font-semibold text-white">{user?.name}</p>
            <p className="truncate text-[0.64rem] text-white/45">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            aria-label="Se déconnecter"
            title="Se déconnecter"
            className="grid size-8 shrink-0 place-items-center rounded-lg text-white/45 transition hover:bg-white/10 hover:text-white"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </div>
    </>
  )

  return (
    <div className="min-h-screen bg-sand-100 p-0 sm:p-4 lg:p-5">
      <div className="mx-auto flex w-full max-w-[1500px] overflow-hidden bg-[#f6f8f7] ring-1 ring-black/5 sm:rounded-[24px] sm:shadow-lift lg:h-[calc(100vh-2.5rem)]">
        {/* ── Sidebar (desktop) ─────────────────────────────────── */}
        <aside className="hidden w-[250px] shrink-0 flex-col bg-[#0e3a31] px-4 py-5 lg:flex print:hidden">
          <SidebarBody />
        </aside>

        {/* ── Working column ────────────────────────────────────── */}
        <div className="flex min-w-0 flex-1 flex-col lg:overflow-y-auto">
          {/* Note: the menu button sits on the left, the same side the drawer slides in from. */}
          <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-sand-200 bg-[#f6f8f7]/95 px-3 py-2.5 backdrop-blur lg:hidden print:hidden">
            <button
              ref={burgerRef}
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Ouvrir le menu"
              aria-expanded={open}
              aria-controls="app-menu"
              className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#0e3a31] text-white"
            >
              <Menu className="size-5" />
            </button>
            <div className="min-w-0 flex-1">
              <Logo compact />
            </div>
            <Link
              to="/app/nouveau"
              aria-label="Nouveau dossier"
              className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-500 text-white"
            >
              <Plus className="size-5" />
            </Link>
          </header>

          <main className="flex-1 px-4 pb-10 pt-4 sm:px-6 sm:pt-6">{header}{children}</main>
        </div>
      </div>

      {/* ── Drawer (below lg), slides from the left like the button ── */}
      <div
        onClick={() => setOpen(false)}
        aria-hidden
        className={`fixed inset-0 z-40 bg-ink-950/45 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />
      <aside
        id="app-menu"
        aria-label="Menu de l’espace"
        aria-hidden={!open}
        className={`fixed inset-y-0 left-0 z-50 flex w-[80%] max-w-[300px] flex-col bg-[#0e3a31] px-4 py-5 text-white shadow-2xl transition-transform duration-300 ease-out lg:hidden ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <SidebarBody onNavigate={() => setOpen(false)} />
      </aside>
    </div>
  )
}
