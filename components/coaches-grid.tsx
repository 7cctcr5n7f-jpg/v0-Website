'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { SectionHeading } from '@/components/section-heading'
import { Reveal } from '@/components/reveal'
import { coaches } from '@/lib/team'

type CoachesGridProps = {
  eyebrow?: string
  title?: string
  description?: string
  align?: 'left' | 'center'
  background?: 'background' | 'charcoal'
  cta?: { label: string; href: string }
  closingLine?: string
}

export function CoachesGrid({
  eyebrow = 'The Team',
  title = 'Coaches In Your Corner',
  description = 'Qualified, motivating and genuinely invested in your progress.',
  align = 'left',
  background = 'charcoal',
  cta,
  closingLine,
}: CoachesGridProps) {
  const [expandedCoach, setExpandedCoach] = useState<string | null>(null)

  return (
    <section
      className={
        background === 'charcoal'
          ? 'bg-charcoal py-20 lg:py-32'
          : 'bg-background py-20 lg:py-32'
      }
    >
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading
          align={align}
          eyebrow={eyebrow}
          title={title}
          description={description}
          className={align === 'center' ? 'mx-auto' : undefined}
        />

        <div className="mt-12 grid grid-cols-2 items-start gap-4 md:grid-cols-3 md:gap-5 lg:mt-14 lg:grid-cols-5">
          {coaches.map((member, i) => (
            <Reveal
              key={member.name}
              delay={i * 80}
              className={
                i === coaches.length - 1 && coaches.length % 2 === 1
                  ? 'coach-grid-fifth'
                  : undefined
              }
            >
              <article
                data-expanded={expandedCoach === member.name}
                className="group relative overflow-hidden border border-steel bg-card outline-none transition-all duration-300 hover:border-neon-blue/60 hover:shadow-[0_0_18px_-8px_rgba(0,150,255,0.5)] focus-within:border-neon-blue data-[expanded=true]:border-neon-blue/60 data-[expanded=true]:shadow-[0_0_18px_-8px_rgba(0,150,255,0.5)]"
              >
                <div className="relative aspect-[4/5]">
                  <button
                    type="button"
                    aria-label={`${expandedCoach === member.name ? 'Hide' : 'Show'} details for ${member.name}`}
                    aria-expanded={expandedCoach === member.name}
                    aria-controls={`coach-details-${i}`}
                    onClick={() =>
                      setExpandedCoach((current) =>
                        current === member.name ? null : member.name,
                      )
                    }
                    className="absolute inset-0 block size-full text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neon-blue"
                  >
                    <Image
                      src={member.image || '/placeholder.svg'}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 20vw, (min-width: 768px) 33vw, 50vw"
                      quality={90}
                      className="object-cover object-[50%_20%] grayscale brightness-110 contrast-105 transition-[filter,transform] duration-300 group-hover:brightness-115 group-hover:contrast-110 group-hover:scale-[1.03]"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black via-black/25 to-transparent"
                    />
                    <span className="absolute inset-x-3 bottom-3 transition-opacity duration-300 md:inset-x-4 md:bottom-4 md:group-hover:opacity-0 md:group-focus-within:opacity-0">
                      <span className="block font-display text-sm font-bold uppercase leading-tight tracking-tight text-balance sm:text-base">
                        {member.name}
                      </span>
                      <span className="mt-1 block text-[11px] font-semibold uppercase leading-snug tracking-wide text-neon-blue text-pretty sm:text-xs">
                        {member.role}
                      </span>
                    </span>
                  </button>

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 hidden flex-col justify-end bg-gradient-to-t from-black via-black/90 to-black/45 p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100 md:flex md:p-4"
                  >
                    <p className="font-display text-sm font-bold uppercase leading-tight tracking-tight text-balance">
                      {member.name}
                    </p>
                    <p className="mt-0.5 text-[10px] font-semibold uppercase leading-snug tracking-wider text-neon-blue">
                      {member.role}
                    </p>
                    <p className="mt-2 line-clamp-5 text-xs leading-relaxed text-light-grey text-pretty">
                      {member.bio}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {member.specialties.slice(0, 3).map((specialty) => (
                        <span
                          key={specialty}
                          className="border border-steel/80 bg-charcoal/80 px-2 py-1 text-[9px] font-medium uppercase tracking-wide text-light-grey"
                        >
                          {specialty}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div
                  id={`coach-details-${i}`}
                  hidden={expandedCoach !== member.name}
                  className="border-t border-steel/80 p-3"
                >
                  <p className="text-xs leading-relaxed text-light-grey text-pretty">
                    {member.bio}
                  </p>
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {member.specialties.slice(0, 3).map((specialty) => (
                      <li
                        key={specialty}
                        className="border border-steel/80 bg-charcoal/80 px-2 py-1 text-[9px] font-medium uppercase tracking-wide text-light-grey"
                      >
                        {specialty}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {closingLine && (
          <p className="mt-10 text-center font-display text-sm font-semibold uppercase tracking-[0.12em] text-light-grey sm:text-base">
            {closingLine}
          </p>
        )}

        {cta && (
          <div className={align === 'center' ? 'mt-12 text-center' : 'mt-12'}>
            <Link
              href={cta.href}
              className="inline-flex items-center gap-2 rounded-md border border-steel bg-background px-6 py-3 text-sm font-semibold uppercase tracking-wide text-foreground transition-all hover:border-neon-blue/50 hover:text-neon-blue"
            >
              {cta.label}
              <ArrowRight className="size-4" />
            </Link>
          </div>
        )}
      </div>
    </section>
  )
}
