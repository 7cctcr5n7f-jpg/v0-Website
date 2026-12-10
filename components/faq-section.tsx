'use client'

import { useState } from 'react'
import { Plus, Minus } from 'lucide-react'
import { SectionHeading } from '@/components/section-heading'
import { LinkedStudioText } from '@/components/contact-links'

export type Faq = { question: string; answer: string }

export function FaqSection({
  faqs,
  eyebrow = 'FAQ',
  title = 'Questions, Answered',
  subtitle,
  compact = false,
  editorial = false,
  initiallyOpenFirst = true,
}: {
  faqs: Faq[]
  eyebrow?: string
  title?: string
  subtitle?: string
  compact?: boolean
  editorial?: boolean
  initiallyOpenFirst?: boolean
}) {
  const [open, setOpen] = useState<number | null>(initiallyOpenFirst ? 0 : null)

  return (
    <section className={editorial ? 'bg-background py-16 sm:py-20 lg:py-28' : compact ? 'bg-background py-10 sm:py-12' : 'bg-background py-20 lg:py-28'}>
      <div className="mx-auto max-w-3xl px-5 lg:px-8">
        <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} />
        <div className={compact ? 'mt-5 divide-y divide-steel/60 border-y border-steel/60' : 'mt-10 divide-y divide-steel/60 border-y border-steel/60'}>
          {faqs.map((faq, i) => {
            const isOpen = open === i
            return (
              <div key={faq.question}>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : i)}
                  className={`flex w-full items-center justify-between gap-4 text-left ${
                    compact && !editorial ? 'min-h-12 py-3' : 'min-h-14 py-5'
                  }`}
                  aria-expanded={isOpen}
                >
                  <span className={`font-display font-bold uppercase tracking-tight text-foreground ${compact ? 'text-sm sm:text-base' : 'text-lg'}`}>
                    {faq.question}
                  </span>
                  {isOpen ? (
                    <Minus className="size-5 shrink-0 text-neon-blue" />
                  ) : (
                    <Plus className="size-5 shrink-0 text-neon-blue" />
                  )}
                </button>
                <div
                  className={`grid transition-all duration-300 motion-reduce:transition-none ${
                    isOpen
                      ? compact
                        ? 'grid-rows-[1fr] pb-3 opacity-100'
                        : 'grid-rows-[1fr] pb-5 opacity-100'
                      : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <p className={`overflow-hidden leading-relaxed text-light-grey ${compact ? 'text-sm' : ''}`}>
                    <LinkedStudioText text={faq.answer} />
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
