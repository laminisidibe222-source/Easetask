import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { LayoutDashboard, LogOut, Plus } from 'lucide-react'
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
 * area beside it. On phones the sidebar is replaced by the fixed bottom bar
 * (`MobileTabBar`), which `App` renders once so it never unmounts.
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

  const SidebarBody = () => (
    <>
      <div className="flex items-center gap-2 px-1">
        <div className="scale-[0.92] origin-left">
          <Logo light />
        </div>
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
          {/* mobile header: logo only — navigation lives in the bottom bar */}
          <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-sand-200 bg-[#f6f8f7]/95 px-3 py-2.5 backdrop-blur lg:hidden print:hidden">
            <Logo compact />
          </header>

          <main className="flex-1 px-4 pb-32 pt-4 sm:px-6 sm:pt-6 lg:pb-10">{header}{children}</main>
        </div>
      </div>
    </div>
  )
}
