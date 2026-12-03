import type { Metadata } from 'next'
import { ContactForm } from '@/components/forms/contact-form'
import { PageHero } from '@/components/page-hero'

export const metadata: Metadata = {
  title: 'Corporate Wellness Enquiry | TENROUNDS Pretoria East',
  description:
    'Tell TENROUNDS about your team and explore corporate membership packages, team fitness challenges and employee wellness programmes.',
  alternates: { canonical: '/corporate-enquiry' },
  robots: { index: false, follow: true },
}

export default function CorporateEnquiryPage() {
  return (
    <main>
      <PageHero
        compact
        eyebrow="Corporate Wellness"
        title="Let's Talk About Your Team."
        description="Share a few details and the TENROUNDS team will follow up about corporate wellness options."
      />
      <section className="bg-background py-12 sm:py-16">
        <div className="mx-auto max-w-2xl px-5 lg:px-8">
          <ContactForm
            heading="Corporate Enquiry"
            subheading="Tell us who you are and a little about your team."
            withCompany
            buttonLabel="Send Corporate Enquiry"
          />
        </div>
      </section>
    </main>
  )
}
