import { ShieldCheck, Zap, HeartPulse, Users } from 'lucide-react'
import { Reveal } from '@/components/reveal'

const benefits = [
  {
    icon: ShieldCheck,
    title: 'Coaches by your side',
    desc: 'A coach welcomes you, explains each round and supports you throughout your workout. You are never left guessing.',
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
    <section className="bg-background py-12 sm:py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <Reveal>
          <div className="mb-7 max-w-2xl sm:mb-10">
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

        <div className="grid grid-cols-1 gap-x-10 md:grid-cols-2 md:gap-x-12 lg:gap-x-16">
          {benefits.map((b, i) => (
            <Reveal key={b.title} delay={i * 60}>
              <article className={`group flex items-start gap-4 border-t border-steel/70 py-5 sm:gap-5 sm:py-6 ${i === 3 ? 'border-b' : ''} ${i === 2 ? 'lg:border-b' : ''}`}>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-cobalt/15 text-neon-blue transition-colors duration-300 group-hover:bg-cobalt/30 sm:size-12">
                  <b.icon className="size-5 sm:size-[22px]" strokeWidth={2} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex items-center gap-2">
                    <span className="font-display text-[10px] font-extrabold tracking-[0.18em] text-neon-blue">
                      0{i + 1}
                    </span>
                    <h3 className="font-display text-sm font-extrabold uppercase leading-snug tracking-tight text-foreground sm:text-base">
                      {b.title}
                    </h3>
                  </div>
                  <p className="max-w-lg text-xs leading-relaxed text-light-grey sm:text-sm">{b.desc}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="mt-7 flex flex-col items-start gap-1 border-t border-steel/70 pt-5 sm:mt-9 sm:flex-row sm:items-center sm:justify-center sm:gap-3 sm:text-center">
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
