'use client'

import {useRef, useState} from 'react'

import Image from '@/app/components/SanityImage'

type Photo = {
  _key: string
  asset?: {_ref?: string} | null
  alt?: string | null
  hotspot?: {x: number; y: number; height: number; width: number} | null
  crop?: {top: number; bottom: number; left: number; right: number} | null
}

/**
 * One large photo with a row of thumbnails under it. The thumbnails are real
 * buttons, labelled "Photo 2: Back of the body", and the arrow keys move
 * between them.
 */
export default function GuitarGallery({
  photos,
  fallbackAlt,
  sold = false,
}: {
  photos: Photo[]
  fallbackAlt: string
  sold?: boolean
}) {
  const [index, setIndex] = useState(0)
  const thumbs = useRef<(HTMLButtonElement | null)[]>([])
  const shown = photos.filter((p) => p.asset?._ref)
  if (shown.length === 0) return null
  const current = shown[Math.min(index, shown.length - 1)]

  function onKeyDown(event: React.KeyboardEvent) {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    if (!step) return
    event.preventDefault()
    const next = (index + step + shown.length) % shown.length
    setIndex(next)
    thumbs.current[next]?.focus()
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-[4/5] overflow-hidden bg-cab">
        <Image
          key={current._key}
          id={current.asset!._ref!}
          alt={current.alt || fallbackAlt}
          width={1000}
          height={1250}
          mode="cover"
          hotspot={current.hotspot ?? undefined}
          crop={current.crop ?? undefined}
          fetchPriority={index === 0 ? 'high' : undefined}
          className={`h-full w-full object-cover ${sold ? 'grayscale' : ''}`}
        />
      </div>
      {shown.length > 1 && (
        <div role="group" aria-label="Photos" onKeyDown={onKeyDown} className="grid grid-cols-5 gap-2 sm:grid-cols-6">
          {shown.map((photo, i) => (
            <button
              key={photo._key}
              ref={(el) => {
                thumbs.current[i] = el
              }}
              type="button"
              aria-label={`Photo ${i + 1}: ${photo.alt || fallbackAlt}`}
              aria-pressed={i === index}
              tabIndex={i === index ? 0 : -1}
              onClick={() => setIndex(i)}
              className={`relative aspect-[4/5] overflow-hidden border-2 ${i === index ? 'border-orange' : 'border-transparent opacity-70 hover:opacity-100'}`}
            >
              <Image
                id={photo.asset!._ref!}
                alt=""
                width={160}
                height={200}
                mode="cover"
                hotspot={photo.hotspot ?? undefined}
                crop={photo.crop ?? undefined}
                className={`h-full w-full object-cover ${sold ? 'grayscale' : ''}`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
