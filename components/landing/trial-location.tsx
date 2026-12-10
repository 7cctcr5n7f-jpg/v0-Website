import { Navigation } from 'lucide-react'
import { ContactAddressLink, ContactPhoneLink } from '@/components/contact-links'
import { Reveal } from '@/components/reveal'
import { business, fullAddress } from '@/lib/business'

export function TrialLocation() {
  return (
    <section className="bg-charcoal py-16 sm:py-20 lg:py-28" aria-labelledby="trial-location-heading">
      <Reveal className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-neon-blue">Find us</p>
            <h2 id="trial-location-heading" className="mt-4 max-w-xl font-display text-4xl font-black uppercase leading-[0.95] tracking-tight sm:text-5xl">
              In the heart of Pretoria East.
            </h2>
            <p className="mt-5 max-w-md text-base leading-relaxed text-light-grey">
              Conveniently located near Faerie Glen, Woodhill, Olympus and Moreleta Park.
            </p>
            <a href={business.directionsLink} target="_blank" rel="noopener noreferrer" data-analytics-event="directions_click" className="mt-7 inline-flex min-h-12 items-center justify-center gap-2 bg-cobalt px-6 py-3 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:bg-neon-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-blue">
              <Navigation aria-hidden="true" className="size-4" /> Get directions
            </a>
          </div>
          <dl className="grid gap-7 sm:grid-cols-2 lg:gap-8">
            <div>
              <dt className="text-xs font-bold uppercase tracking-[0.18em] text-neon-blue">Address</dt>
              <dd className="mt-3 text-base leading-relaxed text-foreground"><ContactAddressLink className="hover:text-neon-blue">{fullAddress}</ContactAddressLink></dd>
            </div>
            <div>
              <dt className="text-xs font-bold uppercase tracking-[0.18em] text-neon-blue">Call us</dt>
              <dd className="mt-3 text-base text-foreground"><ContactPhoneLink className="hover:text-neon-blue">{business.phoneDisplay}</ContactPhoneLink></dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-bold uppercase tracking-[0.18em] text-neon-blue">Opening hours</dt>
              <dd className="mt-3 space-y-1 text-base leading-relaxed text-light-grey">
                {business.hoursDisplay.map((hours) => <p key={hours.days}><span className="text-foreground">{hours.days}:</span> {hours.time}</p>)}
              </dd>
            </div>
          </dl>
        </div>
      </Reveal>
    </section>
  )
}
