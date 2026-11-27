import { useCallback, useRef } from 'react'
import { Link } from 'react-router-dom'
import { CropThumb } from '../CropThumb'

type Crop = { key: string; label: string; cycleDays?: number }

/**
 * Depth-stacked gallery of the whole crop catalogue. The plane tilts with the pointer and
 * every card floats on its own rhythm at a different depth, so the section has
 * real 3D parallax without a WebGL canvas.
 */
export function PlantGallery({ crops }: { crops: Crop[] }) {
  const plane = useRef<HTMLDivElement>(null)

  const onMove = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    const el = plane.current
    if (!el) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const rect = el.getBoundingClientRect()
    const px = (event.clientX - rect.left) / rect.width - 0.5
    const py = (event.clientY - rect.top) / rect.height - 0.5
    el.style.setProperty('--gy', `${(px * 14).toFixed(2)}deg`)
    el.style.setProperty('--gx', `${(-py * -10).toFixed(2)}deg`)
  }, [])

  const reset = useCallback(() => {
    const el = plane.current
    if (!el) return
    el.style.setProperty('--gy', '0deg')
    el.style.setProperty('--gx', '0deg')
  }, [])

  return (
    <div className="gallery-3d" onPointerMove={onMove} onPointerLeave={reset}>
      <div
        ref={plane}
        className="gallery-plane grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4"
      >
        {crops.map((crop, index) => {
          const depth = [0, 34, 18, 46, 10, 28, 40, 16, 52, 22, 36, 8][index % 12]
          return (
            <Link
              key={crop.key}
              to={`/cultures/${crop.key}`}
              className="gallery-card group relative block"
              style={
                {
                  '--z': `${depth}px`,
                  '--bob-delay': `${(index % 6) * 0.45}s`,
                  '--card-ry': `${index % 2 === 0 ? -3 : 3}deg`,
                } as React.CSSProperties
              }
            >
              <div className="overflow-hidden rounded-2xl border border-sand-200/80 bg-white shadow-[0_14px_30px_-22px_rgba(10,15,28,0.6)]">
                <CropThumb
                  crop={crop.key}
                  label={crop.label}
                  className="aspect-[4/3] w-full rounded-none"
                />
                <div className="flex items-baseline justify-between gap-2 px-3 py-2.5">
                  <p className="min-w-0 truncate text-[0.8rem] font-bold text-ink-900">{crop.label}</p>
                  {crop.cycleDays && (
                    <p className="shrink-0 text-[0.62rem] font-semibold text-ink-600">
                      {crop.cycleDays} j
                    </p>
                  )}
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
