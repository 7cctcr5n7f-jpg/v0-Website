'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { DoorOpen, MonitorPlay, Timer } from 'lucide-react'
import { Reveal } from '@/components/reveal'
import { trackFunnelEvent } from '@/lib/analytics'

const steps = [
  {
    icon: DoorOpen,
    step: '01',
    title: 'Walk in.',
    shortTitle: 'Just show up.',
    desc: 'No fixed class times. Simply walk in during opening hours and a coach will get you started.',
    image: '/gallery/tenrounds-exterior-frontage.png',
    alt: 'TENROUNDS gym exterior with illuminated signage and a free-trial sign',
    imagePosition: 'object-center',
    cue: 'ARRIVE',
  },
  {
    icon: MonitorPlay,
    step: '02',
    title: 'Start round one.',
    shortTitle: 'Your workout is ready.',
    desc: 'Follow the screen while your coach keeps you moving. Work for 2.5 minutes, rest for 30 seconds, then repeat.',
    image: '/gallery/tenrounds-round-timer-heart-rate-board.png',
    alt: 'The TENROUNDS workout screen showing the round timer and live member heart rates',
    imagePosition: 'object-center',
    cue: 'MOVE',
  },
  {
    icon: Timer,
    step: '03',
    title: 'Get on with your day.',
    shortTitle: 'Thirty minutes well spent.',
    desc: 'Leave feeling stronger, energised and ready for the rest of your day.',
    image: '/gallery/tenrounds-photoshoot-member-boxing-gloves-smile.jpg',
    alt: 'A smiling woman in boxing gloves at TENROUNDS',
    imagePosition: 'object-[50%_38%]',
    cue: 'FINISH',
  },
]

export function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null)
  const stepRefs = useRef<Array<HTMLElement | null>>([])
  const tracked = useRef(false)
  const [activeStep, setActiveStep] = useState(0)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const engagementObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !tracked.current) {
          tracked.current = true
          trackFunnelEvent('how_it_works_engagement')
          engagementObserver.disconnect()
        }
      },
      { threshold: 0.3 },
    )
    engagementObserver.observe(section)

    const stepObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (!visible) return
        const index = stepRefs.current.indexOf(visible.target as HTMLElement)
        if (index >= 0) setActiveStep(index)
      },
      { rootMargin: '-35% 0px -40% 0px', threshold: [0.05, 0.2, 0.45, 0.7] },
    )

    stepRefs.current.forEach((step) => step && stepObserver.observe(step))
    return () => {
      engagementObserver.disconnect()
      stepObserver.disconnect()
    }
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
        <Reveal className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-neon-blue">How it works</p>
          <h2 className="mt-4 font-display text-4xl font-black uppercase leading-[0.95] tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Walk in. Work hard.
            <br />
            Get on with it.
          </h2>
          <p className="mt-5 max-w-2xl text-pretty leading-relaxed text-light-grey sm:text-lg">
            Just show up. Your workout is planned, and a coach guides you through 10 rounds in 30 minutes.
          </p>
        </Reveal>

        <div className="mt-10 lg:mt-16 lg:grid lg:grid-cols-[1.08fr_0.92fr] lg:items-stretch lg:gap-14">
          <div className="how-sticky-visual relative hidden lg:block">
            <div className="sticky top-28">
              <div className="relative aspect-[4/4.25] overflow-hidden border border-white/10 bg-black shadow-[0_30px_90px_-45px_rgba(0,71,255,0.5)]">
                {steps.map((item, index) => (
                  <div
                    key={item.step}
                    aria-hidden={activeStep !== index}
                    className={`absolute inset-0 transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none ${activeStep === index ? 'scale-100 opacity-100' : 'scale-[1.035] opacity-0'}`}
                  >
                    <Image
                      src={item.image}
                      alt={item.alt}
                      fill
                      priority={index === 0}
                      sizes="(min-width: 1024px) 48vw, 100vw"
                      className={`object-cover ${item.imagePosition}`}
                    />
                  </div>
                ))}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/5 to-black/25" />
                <div className="absolute inset-x-0 bottom-0 p-7 xl:p-9">
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-neon-blue">
                    {steps[activeStep].step} / {steps[activeStep].cue}
                  </p>
                  <h3 className="mt-3 max-w-lg font-display text-4xl font-black uppercase leading-[0.95] tracking-tight text-white xl:text-5xl">
                    {steps[activeStep].shortTitle}
                  </h3>
                </div>
                <div className="absolute right-5 top-5 flex gap-1.5" aria-hidden="true">
                  {steps.map((step, index) => (
                    <span key={step.step} className={`h-1 w-8 transition-colors duration-300 ${index === activeStep ? 'bg-neon-blue' : 'bg-white/35'}`} />
                  ))}
                </div>
              </div>
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-white/45">
                Three simple steps. One complete workout.
              </p>
            </div>
          </div>

          <div className="relative">
            {steps.map((item, index) => (
              <article
                key={item.step}
                ref={(node) => { stepRefs.current[index] = node }}
                className={`how-step relative mb-5 overflow-hidden border bg-[#0b0b0d] transition-colors duration-500 last:mb-0 lg:mb-0 lg:min-h-[72vh] lg:border-x-0 lg:border-t-0 lg:bg-transparent lg:py-12 ${activeStep === index ? 'border-neon-blue/45' : 'border-white/10'}`}
              >
                <div className="relative aspect-[16/9] overflow-hidden border-b border-neon-blue/25 lg:hidden">
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    sizes="100vw"
                    className={`object-cover ${item.imagePosition}`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/15" />
                  <span className="absolute left-4 top-4 font-display text-sm font-black tracking-[0.2em] text-[#f4d84a]">
                    {item.step}
                  </span>
                  <span className="absolute right-4 top-4 text-[9px] font-bold uppercase tracking-[0.18em] text-white/70">
                    {item.cue}
                  </span>
                </div>

                <div className="p-5 sm:p-7 lg:px-0 lg:py-3">
                  <div className="flex items-center gap-3">
                    <span className={`flex size-9 items-center justify-center border text-xs font-black transition-colors ${activeStep === index ? 'border-neon-blue bg-cobalt/20 text-neon-blue' : 'border-white/20 text-white/50'}`}>
                      {item.step}
                    </span>
                    <item.icon className={`size-5 ${activeStep === index ? 'text-neon-blue' : 'text-white/45'}`} aria-hidden="true" />
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">{item.cue}</span>
                  </div>
                  <h3 className={`mt-5 font-display text-3xl font-black uppercase leading-[0.98] tracking-tight transition-colors sm:text-4xl xl:text-5xl ${activeStep === index ? 'text-white' : 'text-white/65'}`}>
                    {item.title}
                  </h3>
                  <p className="mt-4 max-w-xl text-sm leading-relaxed text-light-grey sm:text-base lg:text-lg">
                    {item.desc}
                  </p>

                  {item.step === '02' && (
                    <div className="mt-6 max-w-md border-y border-neon-blue/25 bg-gradient-to-r from-[#0a173b] via-[#0b1020] to-transparent px-4 py-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-display text-3xl font-black leading-none tracking-tight text-white">02:30</p>
                          <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.2em] text-neon-blue">Work</p>
                        </div>
                        <span className="font-display text-xl font-bold text-neon-blue/75" aria-hidden="true">+</span>
                        <div className="text-right">
                          <p className="font-display text-3xl font-black leading-none tracking-tight text-white/75">00:30</p>
                          <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.2em] text-neon-blue">Rest</p>
                        </div>
                      </div>
                      <p className="mt-3 border-t border-white/10 pt-2 text-[9px] font-bold uppercase tracking-[0.15em] text-white/55">
                        Repeat through your 10 rounds.
                      </p>
                    </div>
                  )}

                  {item.step === '03' && (
                    <div className="mt-6 inline-flex items-center gap-3 border-l-2 border-neon-blue bg-gradient-to-r from-cobalt/25 to-transparent px-3 py-2.5">
                      <span className="font-display text-3xl font-black leading-none text-white">30</span>
                      <span className="text-[9px] font-bold uppercase leading-tight tracking-[0.16em] text-white">
                        Minutes<br />well spent.
                      </span>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>

        <Reveal className="mt-10 flex items-center gap-4 border-t border-white/10 pt-6 sm:mt-12">
          <span className="h-px w-8 bg-neon-blue" aria-hidden="true" />
          <p className="font-display text-sm font-black uppercase tracking-[0.08em] text-white sm:text-base">
            <span className="text-neon-blue">30 minutes.</span> That’s the TENROUNDS difference.
          </p>
        </Reveal>
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-neon-blue/30 to-transparent" />
    </section>
  )
}
