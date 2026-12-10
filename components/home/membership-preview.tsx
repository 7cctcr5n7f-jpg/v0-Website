import { SectionHeading } from '@/components/section-heading'
import { MembershipFinder } from '@/components/membership-finder'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

export function MembershipPreview() {
  return (
    <section
      id="pricing"
      className="scroll-mt-24 bg-background pb-9 pt-[4.5rem] sm:pb-12 sm:pt-24 lg:pb-16 lg:pt-32"
    >
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading
          align="center"
          eyebrow="Memberships"
          title="Build Your Membership."
          description="Choose how you train. Find the membership that fits your lifestyle."
          className="mx-auto"
        />
        <div className="mt-8 sm:mt-10">
          <MembershipFinder />
        </div>
        <div className="mt-8 text-center">
          <Link
            href="/memberships"
            className="inline-flex min-h-12 items-center justify-center gap-2 border border-steel px-6 py-3 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:border-neon-blue hover:text-neon-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon-blue"
          >
            Explore memberships
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}
