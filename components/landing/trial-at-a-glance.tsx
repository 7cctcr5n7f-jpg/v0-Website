import { Clock, Award, MapPin, Droplets, CreditCard, Smile } from 'lucide-react'
import { Reveal } from '@/components/reveal'
import { ContactAddressLink } from '@/components/contact-links'
import { fullAddress } from '@/lib/business'

const facts = [
  { icon: Clock, label: 'Workout', value: '30 minutes', detail: 'A complete coached session', span: false },
  { icon: Award, label: 'Experience', value: 'None needed', detail: 'Beginners are welcome', span: false },
  { icon: Droplets, label: 'Bring along', value: 'Activewear + water', detail: 'That is all you need', span: false },
  { icon: CreditCard, label: 'Your first session', value: 'FREE · R0', detail: 'No payment details required', span: false },
  { icon: Smile, label: 'Commitment', value: 'Zero pressure', detail: 'Try us before you decide', span: false },
  { icon: MapPin, label: 'Find us', value: fullAddress, detail: 'Pretoria East', span: true },
]

export function TrialAtAGlance() {
  return (
    <section className="relative overflow-hidden bg-charcoal py-14 sm:py-20 lg:py-24">
      <div className="pointer-events-none absolute -right-28 top-8 size-80 rounded-full bg-cobalt/10 blur-[110px]" />
      <div className="relative mx-auto max-w-6xl px-5 lg:px-8">
        <Reveal>
          <div className="mx-auto mb-8 max-w-2xl text-center sm:mb-12">
            <span className="text-xs font-bold uppercase tracking-[0.24em] text-neon-blue">Before you book</span>
            <h2 className="mt-3 font-display text-3xl font-black uppercase leading-none tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              The details. <span className="text-neon-blue">Sorted.</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-light-grey sm:text-base">
              Everything you need to know before your first TENROUNDS session.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-5">
          {facts.map((fact, i) => (
            <Reveal key={fact.label} delay={i * 55}>
              <article
                className={`group relative flex h-full min-h-[132px] flex-col justify-between overflow-hidden rounded-xl border border-steel/80 bg-card/80 p-3.5 transition-all duration-300 hover:-translate-y-1 hover:border-neon-blue/60 sm:min-h-[154px] sm:p-5 ${fact.span ? 'col-span-2 lg:col-span-1' : ''}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-cobalt/20 text-neon-blue sm:size-10">
                    <fact.icon className="size-4 sm:size-[18px]" />
                  </span>
                  <span className="font-display text-[9px] font-bold uppercase tracking-[0.16em] text-mid-grey sm:text-[10px]">
                    0{i + 1}
                  </span>
                </div>
                <div className="mt-4 min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-mid-grey sm:text-xs">{fact.label}</p>
                  {fact.label === 'Find us' ? (
                    <ContactAddressLink className="mt-1 block font-display text-sm font-black uppercase leading-tight tracking-tight text-foreground hover:text-neon-blue sm:text-lg">
                      {fact.value}
                    </ContactAddressLink>
                  ) : (
                    <p className="mt-1 font-display text-sm font-black uppercase leading-tight tracking-tight text-foreground sm:text-lg">
                      {fact.value}
                    </p>
                  )}
                  <p className="mt-1 text-[11px] leading-snug text-light-grey sm:text-xs">{fact.detail}</p>
                </div>
                <span className="pointer-events-none absolute bottom-0 left-0 h-0.5 w-0 bg-neon-blue transition-all duration-300 group-hover:w-full" />
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
