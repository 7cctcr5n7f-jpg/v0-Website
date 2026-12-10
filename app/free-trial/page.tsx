import type { Metadata } from 'next'
import { TrialBookingForm } from '@/components/forms/trial-booking-form'
import { TrialExperience } from '@/components/landing/trial-experience'
import { TrialFinalCta } from '@/components/landing/trial-final-cta'
import { TrialLocation } from '@/components/landing/trial-location'
import { TrialReviews } from '@/components/landing/trial-reviews'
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
      <section className="bg-background pb-16 pt-24 sm:pb-20 sm:pt-28">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-neon-blue">Your first workout is on us</p>
            <h1 className="mt-3 font-display text-3xl font-black uppercase leading-tight tracking-tight text-foreground sm:text-5xl">
              Come give it a try.
            </h1>
            <p className="mt-3 text-base leading-relaxed text-light-grey sm:text-lg">
              30 minutes, a coach by your side and your first workout free.
            </p>
          </div>
          <GoogleReviewsBadge variant="compact" className="mb-5" />
          <div id="book" className="scroll-mt-24">
            <TrialBookingForm blockedDays={blockedList} />
          </div>
          <p className="mt-5 text-center text-sm text-light-grey">
            No experience needed. No payment or obligation to join.
          </p>
        </div>
      </section>

      <TrialExperience />
      <TrialReviews />
      <TrialLocation />
      <FaqSection
        faqs={trialFaqs}
        eyebrow="Free Trial FAQ"
        title="Before you book"
        compact
        editorial
        initiallyOpenFirst={false}
      />
      <TrialFinalCta />
    </main>
  )
}
