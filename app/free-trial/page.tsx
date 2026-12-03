import type { Metadata } from 'next'
import { TrialBookingForm } from '@/components/forms/trial-booking-form'
import { TrialBenefits } from '@/components/landing/trial-benefits'
import { TrialExperience } from '@/components/landing/trial-experience'
import { TrialFinalCta } from '@/components/landing/trial-final-cta'
import { LocationSection } from '@/components/location-section'
import { TestimonialsSection } from '@/components/testimonials-section'
import { FaqSection, type Faq } from '@/components/faq-section'
import { GoogleReviewsBadge } from '@/components/google-reviews-badge'
import { db } from '@/lib/db'
import { blockedDays as blockedDaysTable } from '@/lib/db/schema'

export const metadata: Metadata = {
  title: 'Free Trial | Your First 30-Minute Session Is On Us',
  description:
    'Book your free first TENROUNDS workout in Garsfontein, Pretoria East. Choose an available date and time, share your contact details and arrive for a coach-supported 30-minute HIIT session. No experience or payment required.',
  alternates: { canonical: '/free-trial' },
  openGraph: {
    title: 'Free Trial | TENROUNDS Garsfontein, Pretoria East',
    description: 'Your first coach-supported 30-minute HIIT session in Garsfontein is on us. No experience required. No class times. No pressure to join.',
    images: [{ url: '/hero-athlete.png', width: 1200, height: 630, alt: 'Free trial HIIT session at TENROUNDS Garsfontein' }],
  },
  twitter: { card: 'summary_large_image', images: ['/hero-athlete.png'] },
  keywords: ['free gym trial Pretoria East', 'free trial HIIT gym Garsfontein', 'try gym for free Pretoria', 'no commitment gym trial Pretoria East'],
}

const trialTestimonial = [
  {
    quote: 'Your first session is free — you will not be disappointed!',
    name: 'T Africa OHS Specialists',
    detail: 'Google review',
  },
]

const trialFaqs: Faq[] = [
  {
    question: 'Do I need previous gym experience?',
    answer: 'No. Beginners and experienced members are welcome, and your coach will guide you at your own pace.',
  },
  {
    question: 'How long is the workout?',
    answer: 'Your coached workout takes 30 minutes.',
  },
  {
    question: 'What should I bring?',
    answer: 'Bring comfortable activewear, training shoes and a water bottle.',
  },
  {
    question: 'Do I need to book a class?',
    answer: 'There are no class times for regular workouts. For your free trial, choose a time above so a coach can welcome you.',
  },
  {
    question: 'Am I obligated to join after my free trial?',
    answer: 'No. Your first workout is free, and there is no obligation to join.',
  },
]

export default async function FreeTrialPage() {
  const blocked = await db.select({ day: blockedDaysTable.day }).from(blockedDaysTable)
  const blockedList = blocked.map((b) => b.day)

  return (
    <main>
      <section className="bg-background pb-10 sm:pb-12" style={{ paddingTop: '7rem' }}>
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-neon-blue">
              Your first workout is on us
            </p>
            <h1 className="mt-2 font-display text-3xl font-black uppercase leading-tight tracking-tight text-foreground sm:text-4xl">
              Book your free trial.
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-light-grey sm:text-base">
              30 minutes. A coach by your side. No experience needed.
            </p>
          </div>
          <GoogleReviewsBadge variant="compact" className="mb-5" />
          <div id="book" className="scroll-mt-24">
            <TrialBookingForm blockedDays={blockedList} />
          </div>
          <aside className="mt-5 border-l-2 border-neon-blue/70 pl-4" aria-labelledby="trial-reassurance-heading">
            <h2
              id="trial-reassurance-heading"
              className="font-display text-sm font-bold uppercase tracking-wide text-foreground"
            >
              Your first session. Zero pressure.
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-light-grey">
              Meet your coach, experience all ten rounds and discover what TENROUNDS is about.
              There&apos;s no obligation to join.
            </p>
          </aside>
        </div>
      </section>

      <TrialBenefits />
      <TrialExperience />
      <TestimonialsSection
        testimonials={trialTestimonial}
        eyebrow="Google Reviews"
        title="What our members say."
        showRating={false}
        compact
      />
      <LocationSection compact showMap={false} />
      <FaqSection
        faqs={trialFaqs}
        eyebrow="Free Trial FAQ"
        title="Before you book"
        compact
        initiallyOpenFirst={false}
      />
      <TrialFinalCta />
    </main>
  )
}
