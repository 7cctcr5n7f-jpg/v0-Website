import { CalendarOff, Clock3, Dumbbell, UserRoundCheck } from 'lucide-react'
import { Reveal } from '@/components/reveal'

const benefits = [
  {
    icon: Clock3,
    number: '01',
    title: '30 minutes',
    desc: 'Your complete full-body workout, already planned.',
  },
  {
    icon: CalendarOff,
    number: '02',
    title: 'No fixed class times',
    desc: 'Simply walk in during opening hours and your coach will get you started.',
  },
  {
    icon: UserRoundCheck,
    number: '03',
    title: 'Coaches included',
    desc: 'Expert guidance and motivation, right on the gym floor.',
  },
  {
    icon: Dumbbell,
    number: '04',
    title: 'No extra fees',
    desc: 'Coaching and your workout programme are included.',
  },
]

export function WhyTenrounds() {
  return (
    <section
      id="difference"
      className="home-story-scene relative isolate scroll-mt-20 overflow-hidden bg-[#090a0d] py-14 sm:py-20 lg:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_at_35%_0%,rgba(0,71,255,0.14),transparent_68%)]"
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-neon-blue/50 to-transparent" />
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="relative max-w-3xl">
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-neon-blue">
            <span className="h-px w-7 bg-neon-blue" aria-hidden="true" />
            The TENROUNDS difference
          </p>
          <h2 className="mt-4 font-display text-4xl font-black uppercase leading-[0.98] tracking-[-0.045em] text-balance text-white sm:text-6xl lg:text-7xl">
            More <span className="text-neon-blue">coaching.</span>
            <br />
            Less gym admin.
          </h2>
          <p className="mt-4 text-pretty text-sm leading-relaxed text-white/70 sm:mt-5 sm:text-base">
            Everything you need to train. Nothing you need to figure out.
          </p>
        </div>

        <div className="relative mt-8 sm:mt-11">
          <Reveal>
            <div className="relative flex min-h-36 items-center gap-5 overflow-hidden border-l-2 border-neon-blue bg-gradient-to-r from-[#0a173b] via-[#0b1020] to-[#0b0b0b] px-4 py-4 shadow-[0_0_34px_-22px_rgba(0,71,255,0.8)] sm:min-h-48 sm:gap-8 sm:px-8 lg:max-w-3xl">
              <span
                className="font-display font-black tracking-[-0.1em] text-white"
                style={{ fontSize: 'clamp(7rem, 30vw, 11rem)', lineHeight: 0.72 }}
                aria-label="10"
              >
                10
              </span>
              <span className="border-l border-white/20 py-1 pl-4 font-display text-xs font-black uppercase leading-[1.65] tracking-[0.12em] text-white sm:pl-7 sm:text-sm">
                Rounds.
                <br />
                One workout.
                <br />
                <span className="text-neon-blue">Zero guesswork.</span>
              </span>
            </div>
          </Reveal>

          <div className="mt-8 border-t border-white/10 pt-6 sm:mt-10 sm:pt-8">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 sm:mb-5">
              <h3 className="font-display text-xl font-black uppercase leading-[1.05] tracking-tight text-white sm:text-3xl">
                Nothing extra.
                <br className="min-[420px]:hidden" />{' '}
                <span className="text-neon-blue sm:text-white">Everything included.</span>
              </h3>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/45 sm:pb-1 sm:text-xs">
                Built into your membership.
              </p>
            </div>

            <div className="difference-benefit-grid grid gap-3 min-[375px]:auto-rows-fr sm:grid-cols-2 sm:gap-4">
              {benefits.map((benefit, index) => (
                <Reveal key={benefit.number} delay={index * 70} className="h-full">
                  <article className="group h-full border border-white/10 bg-white/[0.025] px-4 py-5 transition-colors hover:border-neon-blue/45 hover:bg-white/[0.045] sm:px-5 sm:py-6">
                    <div className="flex items-center justify-between gap-3">
                      <benefit.icon
                        className="size-5 text-neon-blue transition-transform group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                      <span className="font-display text-[10px] font-bold tracking-[0.16em] text-white/35">
                        {benefit.number}
                      </span>
                    </div>
                    <h4 className="mt-3 min-h-9 font-display text-sm font-black uppercase leading-tight tracking-tight text-white sm:mt-4 sm:text-lg">
                      {benefit.title}
                    </h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-white/75 sm:mt-2">
                      {benefit.desc}
                    </p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
