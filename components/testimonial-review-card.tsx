'use client'

import { useState } from 'react'
import { GoogleReviewStars } from '@/components/google-reviews-badge'
import { business } from '@/lib/business'
import type { Testimonial } from '@/lib/content'

export function TestimonialReviewCard({
  testimonial,
  expandable = false,
}: {
  testimonial: Testimonial
  expandable?: boolean
}) {
  const [expanded, setExpanded] = useState(false)
  const { quote, name, detail } = testimonial
  const excerptEnd = quote.lastIndexOf(' ', 145)
  const quoteText =
    expandable && !expanded && quote.length > 145 ? `${quote.slice(0, excerptEnd)}…` : quote

  return (
    <figure className="flex h-full flex-col rounded-2xl border border-steel bg-card p-5 sm:p-6">
      <a
        href={business.googleReviewsUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-analytics-event="google_review_click"
        aria-label={`Read Google reviews including ${name}'s review`}
        className="w-fit rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-blue"
      >
        <GoogleReviewStars className="size-3 sm:size-4" />
      </a>
      <blockquote className="mt-4 flex-1 text-pretty text-sm leading-relaxed text-light-grey sm:mt-5">
        &ldquo;{quoteText}&rdquo;
      </blockquote>
      {expandable && quote.length > 145 && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((current) => !current)}
          className="mt-3 w-fit text-sm font-semibold text-neon-blue underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-blue"
        >
          {expanded ? 'Read less' : 'Read more'}
        </button>
      )}
      <figcaption className="mt-5 border-t border-steel/60 pt-4 sm:mt-6 sm:pt-4">
        <p className="font-display text-xs font-bold uppercase leading-tight tracking-tight text-foreground sm:text-sm">
          {name}
        </p>
        <p className="text-xs text-light-grey">{detail}</p>
      </figcaption>
    </figure>
  )
}
