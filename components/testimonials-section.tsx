import { SectionHeading } from '@/components/section-heading'
import { Reveal } from '@/components/reveal'
import { GoogleReviewsBadge } from '@/components/google-reviews-badge'
import { TestimonialReviewCard } from '@/components/testimonial-review-card'
import { testimonials as defaultTestimonials, type Testimonial } from '@/lib/content'
import { business } from '@/lib/business'

export function TestimonialsSection({
  testimonials = defaultTestimonials,
  eyebrow = 'Social Proof',
  title = 'Loved By Pretoria East',
  subtitle,
  dark = false,
  carousel = false,
  showRating = true,
  compact = false,
}: {
  testimonials?: Testimonial[]
  eyebrow?: string
  title?: string
  subtitle?: string
  dark?: boolean
  carousel?: boolean
  showRating?: boolean
  compact?: boolean
}) {
  return (
    <section className={compact ? 'bg-background py-10 sm:py-12' : dark ? 'bg-charcoal pt-[4.5rem] pb-20 sm:py-20 lg:py-28' : 'bg-background py-20 lg:py-28'}>
      <div className={`mx-auto px-5 lg:px-8 ${compact ? 'max-w-3xl' : 'max-w-7xl'}`}>
        <SectionHeading align="center" eyebrow={eyebrow} title={title} subtitle={subtitle} className="mx-auto" />
        {showRating && (
          <div className="mt-8 flex justify-center">
            <GoogleReviewsBadge />
          </div>
        )}
        <div
          className={
            carousel
              ? '-mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] sm:mt-12 sm:gap-5 [&::-webkit-scrollbar]:hidden'
              : `${compact ? 'mt-5' : 'mt-10 sm:mt-12'} grid grid-cols-2 gap-3 sm:gap-6 ${testimonials.length === 1 ? 'mx-auto max-w-3xl grid-cols-1' : 'lg:grid-cols-4'}`
          }
        >
          {testimonials.map((t, i) => (
            <Reveal
              key={t.name}
              delay={i * 80}
              className={
                carousel
                  ? 'basis-[86%] shrink-0 snap-start sm:basis-[calc((100%-1.25rem)/2)] lg:basis-[calc((100%-2.5rem)/3)]'
                  : ''
              }
            >
              <TestimonialReviewCard testimonial={t} expandable={carousel} />
            </Reveal>
          ))}
        </div>
        {carousel && (
          <p className="mt-1 text-center text-xs text-light-grey sm:hidden">
            Swipe to read more member reviews
          </p>
        )}
        <div className={compact ? 'mt-4 text-center' : 'mt-8 text-center sm:mt-10'}>
          <a
            href={business.googleReviewsUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-analytics-event="google_review_click"
            className="inline-flex min-h-11 items-center justify-center px-4 py-2 text-xs font-bold uppercase tracking-wide text-light-grey underline decoration-white/25 underline-offset-4 transition-colors hover:text-neon-blue hover:decoration-neon-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon-blue"
          >
            Read &amp; Write Reviews on Google
          </a>
        </div>
      </div>
    </section>
  )
}
