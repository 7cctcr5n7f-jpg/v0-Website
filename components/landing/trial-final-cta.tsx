import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

export function TrialFinalCta() {
  return (
    <section className="bg-charcoal py-10 sm:py-12">
      <div className="mx-auto max-w-3xl px-5 text-center lg:px-8">
        <h2 className="font-display text-2xl font-black uppercase tracking-tight text-foreground sm:text-3xl">
          Your first workout is on us.
        </h2>
        <p className="mt-2 text-sm text-light-grey sm:text-base">
          Come experience TENROUNDS for yourself.
        </p>
        <Link
          href="#book"
          data-analytics-event="trial_cta_click"
          className="mt-5 inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-cobalt px-7 py-3 font-display text-sm font-bold uppercase tracking-wide text-accent-foreground transition-colors hover:bg-neon-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-blue"
        >
          Book your free trial <ArrowRight className="size-4" />
        </Link>
      </div>
    </section>
  )
}
