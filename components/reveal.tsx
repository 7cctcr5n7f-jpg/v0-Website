'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

export function Reveal({
  children,
  className,
  delay = 0,
  variant = 'up',
}: {
  children: React.ReactNode
  className?: string
  delay?: number
  variant?: 'up' | 'fade' | 'scale'
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }

    const rect = el.getBoundingClientRect()
    if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
      setVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -7% 0px' },
    )
    observer.observe(el)

    const failSafe = window.setTimeout(() => setVisible(true), 1800)
    return () => {
      observer.disconnect()
      window.clearTimeout(failSafe)
    }
  }, [])

  const hiddenTransform =
    variant === 'scale' ? 'reveal-hidden-scale' : variant === 'fade' ? 'reveal-hidden-fade' : 'reveal-hidden-up'

  return (
    <div
      ref={ref}
      data-revealed={visible ? 'true' : 'false'}
      style={{ transitionDelay: visible ? `${delay}ms` : '0ms' }}
      className={cn('reveal-shell', visible ? 'reveal-visible' : hiddenTransform, className)}
    >
      {children}
    </div>
  )
}
