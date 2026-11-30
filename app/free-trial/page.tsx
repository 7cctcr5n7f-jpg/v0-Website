import type { Metadata } from 'next'
import { MessageCircle, Star } from 'lucide-react'
import { TrialBookingForm } from '@/components/forms/trial-booking-form'
import { TrialBenefits } from '@/components/landing/trial-benefits'
import { TrialAtAGlance } from '@/components/landing/trial-at-a-glance'
import { TrialExperience } from '@/components/landing/trial-experience'
import { DriveTimes } from '@/components/landing/drive-times'
import { TrialFinalCta } from '@/components/landing/trial-final-cta'
import { LocationSection } from '@/components/location-section'
import { TestimonialsSection } from '@/components/testimonials-section'
import { whatsappHref } from '@/lib/business'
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

const heroPoints = ['First session free', '30 minutes with a coach', 'No experience required']

export default async function FreeTrialPage() {
  const blocked = await db.select({ day: blockedDaysTable.day }).from(blockedDaysTable)
  const blockedList = blocked.map((b) => b.day)

  return (
    <main>
      {/* HERO + BOOKING FORM */}
      <section className="relative overflow-hidden pb-20 pt-40">
        <div className="animate-pulse-glow pointer-events-none absolute -right-20 top-20 size-96 rounded-full bg-cobalt/25 blur-[130px]" />
        <div className="animate-pulse-glow pointer-events-none absolute -left-20 bottom-0 size-80 rounded-full bg-neon-blue/20 blur-[120px]" />

        <div className="relative mx-auto grid max-w-7xl items-start gap-12 px-5 lg:grid-cols-2 lg:px-8">
          {/* copy */}
          <div>
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-neon-blue">
              <span className="h-px w-8 bg-neon-blue" />
              Free Trial
            </span>
            <h1 className="mt-4 font-display text-5xl font-black uppercase leading-[0.9] tracking-tight text-balance md:text-6xl">
              Your First Session Is <span className="text-neon-blue text-glow">On Us</span>
            </h1>
            <p className="mt-5 max-w-lg text-pretty text-lg leading-relaxed text-light-grey">
              Try a complete 30-minute, coach-supported workout in Garsfontein. A coach welcomes you, explains the ten rounds and guides you through a beginner-friendly session at your own pace.
            </p>

            <ul className="mt-8 flex flex-wrap gap-3">
              {heroPoints.map((p) => (
                <li
                  key={p}
                  className="rounded-full border border-steel bg-card px-4 py-2 text-sm font-semibold text-foreground"
                >
                  {p}
                </li>
              ))}
            </ul>

            <a
              href={whatsappHref()}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center gap-2 rounded-md bg-[#25D366] px-6 py-3.5 font-display text-sm font-bold uppercase tracking-wide text-black transition-transform hover:scale-[1.02]"
            >
              <MessageCircle className="size-5" /> Got A Question? Ask Before Booking
            </a>
          </div>

          {/* form */}
          <div id="book" className="scroll-mt-28 lg:sticky lg:top-28">
            <div className="mb-4 overflow-hidden rounded-2xl border border-steel bg-card">
              <div className="grid grid-cols-[112px_1fr] items-stretch sm:grid-cols-[140px_1fr]">
                <img
                  src="/gallery/tenrounds-photoshoot-female-members-boxing-duo.jpg"
                  alt="TENROUNDS members enjoying a workout together"
                  className="h-full min-h-[150px] w-full object-cover"
                />
                <div className="flex flex-col justify-center p-4 sm:p-5">
                  <div className="flex items-center gap-1 text-neon-blue" aria-label="5 out of 5 stars">
                    {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="size-3.5 fill-current" />)}
                    <span className="ml-1 text-[10px] font-bold text-light-grey">MEMBER LOVE</span>
                  </div>
                  <p className="mt-2 font-display text-sm font-bold uppercase leading-snug text-foreground sm:text-base">
                    “The best part is the people who make you want to come back.”
                  </p>
                  <p className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-light-grey">Real members. Real community.</p>
                </div>
              </div>
            </div>
            <TrialBookingForm blockedDays={blockedList} />
          </div>
        </div>
      </section>

      {/* BENEFIT CARDS */}
      <TrialBenefits />

      {/* TRIAL AT A GLANCE */}
      <TrialAtAGlance />

      {/* YOUR FIRST TENROUNDS EXPERIENCE */}
      <TrialExperience />

      {/* LOCATION */}
      <LocationSection />

      {/* DRIVE TIMES */}
      <DriveTimes />

      {/* GOOGLE REVIEWS + TESTIMONIALS */}
      <TestimonialsSection
        eyebrow="Google Reviews"
        title="Loved By Pretoria East"
        subtitle="Real reviews from real members who started exactly where you are now."
      />

      {/* FINAL CTA */}
      <TrialFinalCta />
    </main>
  )
}
