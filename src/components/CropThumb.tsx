import { useState } from 'react'

/**
 * Real photograph of a crop, used wherever a crop is shown (pickers, tables,
 * dossier headers). Falls back to the crop's initial if the image is missing.
 */
export function CropThumb({
  crop,
  label,
  className = 'size-10 rounded-xl',
  textClass = 'text-[0.8rem]',
}: {
  crop: string
  label: string
  className?: string
  textClass?: string
}) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <span
        aria-hidden
        className={`grid shrink-0 place-items-center bg-brand-50 font-display font-bold text-brand-700 ${className} ${textClass}`}
      >
        {label.charAt(0).toUpperCase()}
      </span>
    )
  }

  return (
    <span className={`crop-3d block shrink-0 overflow-hidden bg-sand-100 ${className}`}>
      <img
        src={`/crops/${crop}.jpg`}
        alt=""
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className="size-full object-cover"
      />
    </span>
  )
}
