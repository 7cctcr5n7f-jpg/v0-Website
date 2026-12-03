'use client'

import Image from 'next/image'
import { useEffect, useRef } from 'react'
import { DoorOpen, MonitorPlay, Timer } from 'lucide-react'
import { Reveal } from '@/components/reveal'
import { trackFunnelEvent } from '@/lib/analytics'

const steps = [
  {
    icon: DoorOpen,
    step: '01',
    title: 'Walk in.',
    desc: 'No class bookings or fixed start times. Arrive when it suits you and a trainer will get you started.',
    image: '/gallery/tenrounds-exterior-frontage.png',
    alt: 'TENROUNDS gym exterior with illuminated signage and a free-trial sign',
    imagePosition: 'object-center',
  },
  {
    icon: MonitorPlay,
    step: '02',
    title: 'Start round one.',
    desc: 'Follow the screen while your coach keeps you moving. Work for 2.5 minutes, rest for 30 seconds, then repeat.',
    image: '/gallery/tenrounds-round-timer-heart-rate-board.png',
    alt: 'The TENROUNDS workout screen showing the round timer and live member heart rates',
    imagePosition: 'object-center',
  },
  {
    icon: Timer,
    step: '03',
    title: 'Get on with your day.',
    desc: 'Leave feeling stronger, energised and ready for the rest of your day.',
    image: '/gallery/tenrounds-photoshoot-member-boxing-gloves-smile.jpg',
    alt: 'A smiling woman in boxing gloves at TENROUNDS',
    imagePosition: 'object-[50%_38%]',
  },
]

export function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null)
  const tracked = useRef(false)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !tracked.current) {
          tracked.current = true
          trackFunnelEvent('how_it_works_engagement')
          observer.disconnect()
        }
      },
      { threshold: 0.3 },
    )
    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      className="relative scroll-mt-16 overflow-hidden border-y border-white/[0.06] bg-charcoal py-16 sm:py-20 lg:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_at_50%_0%,rgba(0,71,255,0.12),transparent_70%)]"
      />
      <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-neon-blue">
            How it works
          </p>
          <h2 className="mt-4 font-display text-4xl font-black uppercase leading-[0.95] tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Walk in. Work hard.
            <br />
            Get on with it.
          </h2>
          <p className="mt-5 max-w-2xl text-pretty leading-relaxed text-light-grey sm:text-lg">
            Just show up. Your workout is planned, and a coach guides you through 10 rounds in 30 minutes.
          </p>
        </div>

        <div className="relative mt-9 grid gap-5 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[12%] right-[12%] top-5 hidden h-px bg-gradient-to-r from-transparent via-neon-blue/55 to-transparent lg:block"
          />
          {steps.map((item, index) => (
            <Reveal key={item.step} delay={index * 100} className="h-full">
              <article className="group relative flex h-full flex-col overflow-hidden border border-white/10 bg-[#0b0b0d] transition-colors hover:border-neon-blue/35">
                <div
                  className="relative overflow-hidden border-b border-neon-blue/30 bg-black"
                  style={{ aspectRatio: '16 / 10' }}
                >
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 80vw, 100vw"
                    className={`object-cover transition-transform duration-700 group-hover:scale-[1.03] ${item.imagePosition}`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
                  <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 sm:p-5">
                    <span className="flex items-center gap-3">
                      <span className="font-display text-sm font-black tracking-[0.2em] text-[#f4d84a]">
                        {item.step}
                      </span>
                      <item.icon className="size-4 text-white" aria-hidden="true" />
                    </span>
                    <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/65">
                      {index === 0 ? 'Arrive' : index === 1 ? 'Move' : 'Finish'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <h3 className="font-display text-2xl font-black uppercase leading-tight tracking-tight text-white sm:text-3xl">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/75 sm:text-base">
                    {item.desc}
                  </p>

                  {item.step === '02' && (
                    <div className="mt-5 border-y border-neon-blue/25 bg-gradient-to-r from-[#0a173b] via-[#0b1020] to-[#0b0b0d] px-4 py-3 shadow-[0_0_30px_-22px_rgba(0,71,255,0.9)]">
                      <div className="flex items-center justify-between gap-3">
                        <div className="rounded-sm bg-cobalt/15 px-2 py-1 shadow-[0_0_24px_-8px_rgba(0,71,255,0.65)]">
                          <p className="font-display text-2xl font-black leading-none tracking-tight text-white sm:text-3xl">
                            02:30
                          </p>
                          <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.2em] text-neon-blue">
                            Work
                          </p>
                        </div>
                        <span className="font-display text-lg font-bold text-neon-blue/75" aria-hidden="true">
                          +
                        </span>
                        <div className="rounded-sm px-2 py-1 text-right opacity-75">
                          <p className="font-display text-2xl font-black leading-none tracking-tight text-white sm:text-3xl">
                            00:30
                          </p>
                          <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.2em] text-neon-blue">
                            Rest
                          </p>
                        </div>
                      </div>
                      <p className="mt-3 border-t border-white/10 pt-2 text-[9px] font-bold uppercase tracking-[0.15em] text-white/55">
                        Repeat through your 10 rounds.
                      </p>
                    </div>
                  )}

                  {item.step === '03' && (
                    <div className="mt-5 inline-flex w-fit items-center gap-3 border-l-2 border-neon-blue bg-gradient-to-r from-cobalt/25 to-transparent px-3 py-2.5">
                      <span className="font-display text-3xl font-black leading-none text-white">
                        30
                      </span>
                      <span className="text-[9px] font-bold uppercase leading-tight tracking-[0.16em] text-white">
                        Minutes
                        <br />
                        well spent.
                      </span>
                    </div>
                  )}
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="mt-8 flex items-center gap-4 border-t border-white/10 pt-5 sm:mt-10 sm:pt-6">
          <span className="h-px w-8 bg-neon-blue" aria-hidden="true" />
          <p className="font-display text-sm font-black uppercase tracking-[0.08em] text-white sm:text-base">
            <span className="text-neon-blue">30 minutes.</span> That’s the TENROUNDS difference.
          </p>
        </div>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-neon-blue/30 to-transparent"
      />
    </section>
  )
}
