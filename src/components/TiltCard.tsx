import { useCallback, useRef, type ReactNode } from 'react'

/**
 * Card that tilts in 3D under the pointer. Only runs on devices with a real
 * pointer, and never when the visitor asked for reduced motion.
 */
export function TiltCard({
  children,
  className = '',
  strength = 7,
  lift = 6,
  style,
}: {
  children: ReactNode
  className?: string
  strength?: number
  lift?: number
  style?: React.CSSProperties
}) {
  const ref = useRef<HTMLDivElement>(null)
  const fine = useRef(
    typeof window === 'undefined'
      ? false
      : window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
          !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  const onMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const el = ref.current
      if (!el || !fine.current) return
      const rect = el.getBoundingClientRect()
      const px = (event.clientX - rect.left) / rect.width - 0.5
      const py = (event.clientY - rect.top) / rect.height - 0.5
      el.classList.add('is-tracking')
      el.style.setProperty('--tilt-y', `${(px * strength * 2).toFixed(2)}deg`)
      el.style.setProperty('--tilt-x', `${(-py * strength * 2).toFixed(2)}deg`)
      el.style.setProperty('--lift-x', `${(px * lift).toFixed(1)}px`)
      el.style.setProperty('--lift-y', `${(py * lift).toFixed(1)}px`)
    },
    [strength, lift],
  )

  const reset = useCallback(() => {
    const el = ref.current
    if (!el) return
    el.classList.remove('is-tracking')
    el.style.setProperty('--tilt-y', '0deg')
    el.style.setProperty('--tilt-x', '0deg')
    el.style.setProperty('--lift-x', '0px')
    el.style.setProperty('--lift-y', '0px')
  }, [])

  return (
    <div ref={ref} onPointerMove={onMove} onPointerLeave={reset} style={style} className={`tilt-3d ${className}`}>
      {children}
    </div>
  )
}
