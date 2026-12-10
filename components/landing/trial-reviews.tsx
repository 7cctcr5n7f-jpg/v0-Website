import { ArrowUpRight } from 'lucide-react'
import { GoogleReviewsBadge, GoogleReviewStars } from '@/components/google-reviews-badge'
import { Reveal } from '@/components/reveal'
import { business } from '@/lib/business'

export function TrialReviews() {
  return (
    <section className="bg-background py-16 sm:py-20 lg:py-28" aria-labelledby="trial-reviews-heading">
      <Reveal className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-neon-blue">Google reviews</p>
            <h2 id="trial-reviews-heading" className="mt-4 max-w-xl font-display text-4xl font-black uppercase leading-[0.95] tracking-tight sm:text-5xl">
              What our members say.
            </h2>
            <GoogleReviewsBadge variant="compact" className="mt-6" />
          </div>
          <figure className="lg:pt-2">
            <GoogleReviewStars />
            <blockquote className="mt-5 max-w-2xl font-display text-2xl font-bold leading-snug text-foreground sm:text-3xl">
              &ldquo;Your first session is free — you will not be disappointed!&rdquo;
            </blockquote>
            <figcaption className="mt-6 text-sm font-bold uppercase tracking-wide text-foreground">
              T Africa OHS Specialists <span className="block pt-1 text-xs font-normal normal-case text-light-grey">Google review</span>
            </figcaption>
            <a href={business.googleReviewsUrl} target="_blank" rel="noopener noreferrer" data-analytics-event="google_review_click" className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-bold uppercase tracking-wide text-neon-blue hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon-blue">
              Read &amp; write reviews on Google <ArrowUpRight aria-hidden="true" className="size-4" />
            </a>
          </figure>
        </div>
      </Reveal>
    </section>
  )
}
