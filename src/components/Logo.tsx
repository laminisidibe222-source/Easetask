import { Link } from 'react-router-dom'

/**
 * Brand mark: an E whose three arms are field rows, closing on a seed dot.
 * Drawn as SVG so it stays sharp at 24 px and matches the palette exactly.
 */
export function LogoMark({
  size = 36,
  tone = 'dark',
  className = '',
}: {
  size?: number
  /** `light` uses the cream tile, for dark surfaces. */
  tone?: 'dark' | 'light'
  className?: string
}) {
  const cream = tone === 'light'
  return (
    <span
      className={`grid shrink-0 place-items-center overflow-hidden rounded-[10px] ${
        cream ? 'bg-[#f5f1e7]' : 'bg-[#0e3a31] ring-1 ring-white/10'
      } ${className}`}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <svg viewBox="0 0 56 56" width={size} height={size} fill="none">
        <g stroke={cream ? '#0e3a31' : '#ffffff'} strokeWidth="5" strokeLinecap="round">
          <path d="M18 14v28" />
          <path d="M18 14h21" />
          <path d="M18 28h16" />
          <path d="M18 42h21" />
        </g>
        <circle cx="40" cy="28" r="5" fill={cream ? '#00a676' : '#5adeb0'} />
      </svg>
    </span>
  )
}

export function Logo({ compact = false, light = false }: { compact?: boolean; light?: boolean }) {
  return (
    <Link to="/" className="group logo-3d inline-flex items-center gap-2">
      <span className="logo-mark-3d block">
        <span className="block transition-transform duration-500 group-hover:scale-[1.04]">
          <LogoMark size={36} tone={light ? 'light' : 'dark'} />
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
            className={`mt-1 block whitespace-nowrap text-[0.62rem] font-semibold uppercase tracking-[0.18em] ${
              light ? 'text-white/70' : 'text-brand-700'
            }`}
          >
            Dossiers de récolte
          </span>
        )}
      </span>
    </Link>
  )
}
