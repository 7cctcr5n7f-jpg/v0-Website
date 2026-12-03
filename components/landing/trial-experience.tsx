'use client'

import { ChevronDown } from 'lucide-react'

const phases = [
  {
    number: '01',
    title: 'Arrive',
    description: "We'll welcome you, show you around and introduce you to your coach.",
  },
  {
    number: '02',
    title: 'Train',
    description: "Your coach will explain the ten rounds, assign your heart-rate monitor and guide you through each round.",
  },
  {
    number: '03',
    title: 'Finish',
    description: 'Complete your workout, see your progress and ask us anything about membership.',
  },
]

export function TrialExperience() {
  return (
    <section className="bg-background py-10 sm:py-12" aria-labelledby="trial-experience-heading">
      <div className="mx-auto max-w-3xl px-5 lg:px-8">
        <h2
          id="trial-experience-heading"
          className="mb-4 font-display text-xl font-black uppercase tracking-tight text-foreground sm:text-2xl"
        >
          Your first visit. Made easy.
        </h2>
        <div className="divide-y divide-steel border-y border-steel">
          {phases.map((phase) => (
            <details key={phase.number} className="group py-3">
              <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-neon-blue [&::-webkit-details-marker]:hidden">
                <span className="font-display text-xs font-bold text-neon-blue">{phase.number}</span>
                <span className="flex-1 font-display text-sm font-bold uppercase text-foreground">
                  {phase.title}
                </span>
                <ChevronDown className="size-4 text-neon-blue transition-transform group-open:rotate-180" />
              </summary>
              <p className="pb-2 pl-9 pr-7 text-sm leading-relaxed text-light-grey">
                {phase.description}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
