'use client'

import { useState } from 'react'
import Image from 'next/image'
import { MapPin } from 'lucide-react'
import { business } from '@/lib/business'

/**
 * Click-to-load Google Maps facade.
 * - Initial render shows a lightweight, optimized preview image (no Google Maps).
 * - The interactive iframe is only injected after the user clicks, keeping
 *   Google Maps off the critical path and out of LCP / initial payload.
 */
export function MapEmbed({
  src,
  title,
  previewImage = '/gym-exterior-night.jpg',
}: {
  src: string
  title: string
  previewImage?: string
}) {
  const [loaded, setLoaded] = useState(false)

  if (loaded) {
    return (
      <iframe
        title={title}
        src={src}
        className="h-full min-h-64 w-full sm:min-h-80"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    )
  }

  return (
    <button
      type="button"
      onClick={() => setLoaded(true)}
      aria-label={`Load interactive map for ${title}`}
      className="group relative h-full min-h-64 w-full overflow-hidden sm:min-h-80"
    >
      <Image
        src={previewImage}
        alt="TENROUNDS gym exterior in Garsfontein, Pretoria East"
        fill
        sizes="(max-width: 1024px) 100vw, 55vw"
        className="brightness-[1.75] object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/5 to-transparent transition-colors group-hover:from-black/60" />
      <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-5 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-neon-blue text-background shadow-lg transition-transform group-hover:scale-110">
          <MapPin className="size-6" />
        </span>
        <span className="font-display text-sm font-bold uppercase tracking-widest text-foreground">
          TENROUNDS · Garsfontein
        </span>
        <span className="text-sm text-white/85">
          {business.address.street}, {business.address.suburb}
        </span>
        <span className="rounded-md border border-white/50 px-4 py-2 font-display text-xs font-bold uppercase tracking-wider text-white transition-colors group-hover:border-neon-blue group-hover:bg-cobalt">
          Tap to load interactive map
        </span>
      </span>
    </button>
  )
}
