'use client'

import { useState, useRef } from 'react'
import Image from 'next/image'
import { Play } from 'lucide-react'

/**
 * Self-hosted testimonial video with a poster + click-to-play facade.
 * - No iframe, no third-party (Facebook) scripts.
 * - preload="none" so the ~1.7MB MP4 is NOT downloaded until the user clicks play.
 * - The poster uses next/image (optimized AVIF/WebP) to keep the initial paint light.
 */
export function VideoTestimonial() {
  const [playing, setPlaying] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  function handlePlay() {
    setPlaying(true)
    // Wait for the <video> to mount, then start playback.
    requestAnimationFrame(() => {
      videoRef.current?.play().catch(() => {
        /* user can press the native control if autoplay is blocked */
      })
    })
  }

  return (
    <div
      className="relative w-full overflow-hidden rounded-xl border border-white/10 bg-black"
      style={{ aspectRatio: playing ? '9 / 16' : '6 / 7' }}
    >
      {playing ? (
        <video
          ref={videoRef}
          src="/testimonial-member.mp4"
          poster="/izelle-testimonial-video-poster.jpg"
          controls
          playsInline
          preload="none"
          className="absolute inset-0 size-full object-cover"
        >
          <track kind="captions" />
        </video>
      ) : (
        <button
          type="button"
          onClick={handlePlay}
          aria-label="Watch Izelle's story"
          className="group absolute inset-0 size-full"
        >
          <Image
            src="/izelle-testimonial-video-poster.jpg"
            alt=""
            fill
            sizes="(min-width: 768px) 220px, 100vw"
            quality={90}
            className="object-cover object-top"
          />
          <span className="absolute inset-0 bg-black/15 transition-colors group-hover:bg-black/5" />
          <span className="absolute left-1/2 top-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/70 bg-cobalt text-white transition-transform group-hover:scale-110">
            <Play className="ml-1 size-6 fill-current" />
          </span>
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-3 pb-3 pt-10 font-display text-xs font-bold uppercase tracking-wide text-white">
            Watch Izelle&apos;s story
          </span>
        </button>
      )}
    </div>
  )
}
