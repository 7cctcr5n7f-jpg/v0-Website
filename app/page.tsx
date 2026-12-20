import { Hero } from '@/components/home/hero'
import { WhyTenrounds } from '@/components/home/why-tenrounds'
import { HowItWorks } from '@/components/home/how-it-works'
import { Experience } from '@/components/home/experience'
import { CoachesGrid } from '@/components/coaches-grid'
import { Results } from '@/components/home/results'
import { MembershipPreview } from '@/components/home/membership-preview'
import { CorporatePreview } from '@/components/home/corporate-preview'
import { IntensityBand } from '@/components/home/intensity-band'
import { TestimonialsSection } from '@/components/testimonials-section'
import { LocationSection } from '@/components/location-section'
import { FaqSection } from '@/components/faq-section'
import { CtaBanner } from '@/components/cta-banner'
import { JsonLd } from '@/components/json-ld'
import { faqSchema } from '@/lib/seo'
import { generalFaqs } from '@/lib/content'

export default function HomePage() {
  return (
    <main>
      <JsonLd data={faqSchema(generalFaqs)} />
      <div className="home-story-sequence">
        <Hero />
        <WhyTenrounds />
        <HowItWorks />
        <Experience />
        <Results />
      </div>
      <TestimonialsSection
        dark
        carousel
        eyebrow="Member reviews"
        title="Real People. Real Results."
        subtitle="Feel welcome. Get the help you need. Hear what keeps members coming back."
      />
      <CoachesGrid
        align="center"
        background="background"
        eyebrow="Meet your coaches"
        title="You're Never On Your Own"
        description="Great workouts are one thing. Having someone in your corner makes all the difference."
        closingLine="Real coaches. Real guidance. Every session."
        cta={{ label: 'Meet The Full Team', href: '/meet-the-team' }}
      />
      <MembershipPreview />
      <LocationSection dark />
      <FaqSection faqs={generalFaqs} />
      <CorporatePreview />
      <IntensityBand />
      <CtaBanner
        headline="30 Minutes Could Change Your Routine."
        subheadline="Come experience TENROUNDS for yourself. Your first workout is on us."
        buttonLabel="Book Your Free Trial"
      />
    </main>
  )
}
