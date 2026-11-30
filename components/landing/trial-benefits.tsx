import { ShieldCheck, Zap, HeartPulse, Users } from 'lucide-react'
import { Reveal } from '@/components/reveal'

const benefits = [
  {
    icon: ShieldCheck,
    title: 'Coaches by your side',
    desc: "Never wonder what to do next. A coach welcomes you, explains each round and supports you throughout your workout.",
  },
  {
    icon: Zap,
    title: '30 minutes. Full impact.',
    desc: 'A complete strength and cardio workout that fits into even your busiest day.',
  },
  {
    icon: HeartPulse,
    title: 'See your progress',
    desc: 'Live heart-rate monitoring puts your effort, calories and progress on the big screen.',
  },
  {
    icon: Users,
    title: 'Your level. Your pace.',
    desc: 'Whether you are starting out or already active, every workout can be adapted to you.',
  },
]

export function TrialBenefits() {
  return (
    <section className="bg-background py-14 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <Reveal>
          <div className="mb-8 max-w-2xl sm:mb-10">
            <span className="text-xs font-bold uppercase tracking-[0.24em] text-neon-blue">
              The TENROUNDS difference
            </span>
            <h2 className="mt-3 font-display text-3xl font-black uppercase leading-[0.95] tracking-tight text-balance sm:text-4xl lg:text-5xl">
              A better way to train.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-light-grey sm:text-base">
              Everything you need to get more from every workout. Nothing you don't.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-5 lg:grid-cols-2 lg:gap-x-10 lg:gap-y-5">
          {benefits.map((b, i) => (
            <Reveal key={b.title} delay={i * 70}>
              <article className="group flex h-full items-start gap-3 rounded-xl border border-steel/80 bg-card/70 p-3.5 transition-all duration-300 hover:border-neon-blue/50 hover:bg-card sm:gap-5 sm:p-5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cobalt to-neon-blue text-white shadow-md transition-transform duration-300 group-hover:scale-105">
                  <b.icon className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex items-center gap-2">
                    <span className="font-display text-[10px] font-extrabold tracking-[0.18em] text-neon-blue">
                      0{i + 1}
                    </span>
                    <span className="h-px w-5 bg-neon-blue/50" />
                    <h3 className="font-display text-sm font-extrabold uppercase leading-snug tracking-tight text-foreground sm:text-base">
                      {b.title}
                    </h3>
                  </div>
                  <p className="text-xs leading-relaxed text-light-grey sm:text-sm">{b.desc}</p>
                </div>
                <span className="hidden self-center text-neon-blue/0 transition-all duration-300 group-hover:translate-x-1 group-hover:text-neon-blue sm:block" aria-hidden="true">→</span>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="mt-8 flex flex-col items-center justify-center gap-2 border-t border-steel/70 pt-6 text-center sm:mt-10 sm:flex-row sm:gap-3">
          <span className="font-display text-sm font-black uppercase tracking-wide text-foreground sm:text-base">
            30 minutes. 10 rounds. All heart.
          </span>
          <span className="hidden text-neon-blue sm:inline">/</span>
          <span className="text-xs font-semibold uppercase tracking-widest text-light-grey">
            Your first session is free
          </span>
        </div>
      </div>
    </section>
  )
}
