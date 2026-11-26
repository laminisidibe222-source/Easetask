import { Link } from 'react-router-dom'

export function Logo({ compact = false, light = false }: { compact?: boolean; light?: boolean }) {
  return (
    <Link to="/" className="group inline-flex items-center gap-2.5">
      <span className="logo-3d block size-9 shrink-0" aria-hidden>
        <span className="logo-mark-3d block size-full overflow-hidden rounded-xl shadow-[0_8px_20px_-10px_rgba(0,166,118,0.9)] ring-1 ring-black/5">
          <img src="/logo-mark.jpg" alt="" className="size-full scale-[1.06] object-cover" />
        </span>
      </span>
      <span className="leading-none">
        <span
          className={`block font-display text-[1.15rem] font-bold tracking-tight ${
            light ? 'text-white' : 'text-ink-900'
          }`}
        >
          EaseTask
        </span>
        {!compact && (
          <span
            className={`block whitespace-nowrap text-[0.64rem] font-semibold uppercase tracking-[0.15em] ${
              light ? 'text-brand-200' : 'text-brand-700'
            }`}
          >
            Dossiers de récolte
          </span>
        )}
      </span>
    </Link>
  )
}
