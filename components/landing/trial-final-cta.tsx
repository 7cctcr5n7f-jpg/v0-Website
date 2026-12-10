import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

export function TrialFinalCta() {
  return (
    <section className="bg-cobalt py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-3xl px-5 text-center lg:px-8">
        <h2 className="font-display text-4xl font-black uppercase leading-tight tracking-tight text-white sm:text-5xl">
          Your first workout is on us.
        </h2>
        <p className="mt-4 text-base text-white sm:text-lg">
          Come experience TENROUNDS for yourself.
        </p>
        <Link
          href="#book"
          data-analytics-event="trial_cta_click"
          className="mt-7 inline-flex min-h-12 items-center justify-center gap-2 bg-white px-7 py-3 font-display text-sm font-bold uppercase tracking-wide text-black transition-colors hover:bg-light-grey focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Book your free trial <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    </section>
  )
}
