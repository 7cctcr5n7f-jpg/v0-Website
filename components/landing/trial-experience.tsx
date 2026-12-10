'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Reveal } from '@/components/reveal'

const steps = [
  {
    number: '01',
    title: "Walk in. We've got you.",
    description: "Meet your coach. Get comfortable. We'll take it from here.",
    image: '/gallery/tenrounds-first-workout-welcome.png',
    alt: 'A smiling TENROUNDS coach at the studio reception',
  },
  {
    number: '02',
    title: 'Get connected. Get coached.',
    description: "We'll connect your heart-rate monitor, show you every station and guide you through all 10 rounds. Your coach is with you every step of the way.",
    image: '/gallery/tenrounds-first-workout-heart-rate-coaching.png',
    alt: 'A TENROUNDS coach helping a member with her heart-rate watch',
  },
  {
    number: '03',
    title: '30 minutes later. You did it.',
    description:
      "Thirty minutes later, you've completed your workout. No pressure, no judgement. Just a great feeling and a reason to come back.",
    image: '/gallery/tenrounds-first-workout-celebration.png',
    alt: 'A group celebrating together outside TENROUNDS',
  },
]

export function TrialExperience() {
  const [immersive, setImmersive] = useState(false)
  const storyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const media = window.matchMedia('(min-height: 500px) and (prefers-reduced-motion: no-preference)')
    const update = () => setImmersive(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!immersive) return
    const story = storyRef.current
    if (!story) return
    const stage = story.querySelector<HTMLElement>('[data-story-stage]')
    const scenes = story.querySelectorAll<HTMLElement>('[data-story-scene]')
    const markers = story.querySelectorAll<HTMLElement>('[data-story-marker]')
    if (!stage) return

    let frame = 0
    const update = () => {
      frame = 0
      const rect = story.getBoundingClientRect()
      const distance = rect.height - stage.offsetHeight
      const progress = Math.max(0, Math.min(1, (64 - rect.top) / Math.max(distance, 1)))
      const position = progress * (steps.length - 1)

      scenes.forEach((scene, index) => {
        const difference = Math.abs(position - index)
        const fade = Math.max(0, Math.min(1, (difference - 0.3) / 0.4))
        const opacity = 1 - fade * fade * (3 - 2 * fade)
        scene.style.opacity = String(opacity)
        const image = scene.querySelector<HTMLElement>('[data-story-image]')
        const copy = scene.querySelector<HTMLElement>('[data-story-copy]')
        if (image) image.style.transform = `scale(${1.04 + Math.min(difference, 1) * 0.06})`
        if (copy) copy.style.transform = `translateY(${(1 - opacity) * 24}px)`
        markers[index]?.setAttribute('data-active', String(Math.round(position) === index))
      })
    }
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [immersive])

  return (
    <section className="bg-charcoal py-16 sm:py-20 lg:py-28" aria-labelledby="trial-experience-heading">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <Reveal className="max-w-5xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-neon-blue">Your first workout</p>
          <h2
            id="trial-experience-heading"
            className="mt-5 font-display text-4xl font-black uppercase leading-[0.95] tracking-tight text-foreground sm:text-5xl lg:text-6xl"
          >
            Your first workout. Here&apos;s what to expect.
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-light-grey sm:text-lg">
            Never trained with us before? Not fit enough? Not sure what to do? Perfect. That&apos;s exactly why we&apos;re here.
          </p>
        </Reveal>

        </div>
        {immersive ? (
          <div ref={storyRef} className="relative mt-10 lg:mt-16 trial-story" data-trial-story>
            <style>{`
              .trial-story { height: 320vh; height: 320svh; }
              .trial-story-stage { height: calc(100vh - 4rem); height: calc(100svh - 4rem); }
              .trial-story-image { height: 55%; }
              @media (min-width: 1024px) {
                .trial-story { height: 380vh; }
                .trial-story-image { height: auto; }
              }
            `}</style>
            <div data-story-stage className="trial-story-stage sticky top-16 overflow-hidden bg-black" aria-hidden="true">
              {steps.map((step, index) => (
                <div key={step.number} data-story-scene className="absolute inset-0" style={{ opacity: index === 0 ? 1 : 0 }}>
                  <div data-story-image className="trial-story-image absolute inset-x-0 top-0 will-change-transform [mask-image:linear-gradient(to_bottom,black_65%,transparent_100%)] lg:inset-0 lg:[mask-image:none]">
                    <Image src={step.image} alt="" fill sizes="100vw" className={`object-cover ${index === 0 ? 'object-[35%_center] lg:object-[50%_40%]' : 'object-center'}`} />
                  </div>
                  <div className={`absolute inset-0 hidden lg:block ${index === 0 ? 'bg-gradient-to-l' : 'bg-gradient-to-r'} from-black/95 via-black/70 to-black/10`} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent lg:from-black/65 lg:via-transparent lg:to-black/20" />
                  <div data-story-copy className={`absolute inset-x-0 bottom-20 mx-auto flex max-w-7xl flex-col px-5 will-change-transform lg:inset-0 lg:justify-center lg:px-8 ${index === 0 ? 'items-start text-left lg:items-end lg:text-right' : 'items-start'}`}>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-neon-blue lg:text-sm lg:tracking-[0.24em]">The first workout &nbsp; / &nbsp; {step.number}</p>
                    <h3 className="mt-3 max-w-[650px] font-display text-3xl font-black uppercase leading-[0.95] tracking-tight text-white sm:text-4xl lg:mt-5 lg:text-5xl xl:text-7xl">
                      {step.title}
                    </h3>
                    <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/90 sm:text-base lg:mt-6 lg:text-lg lg:text-white/85 xl:text-xl">{step.description}</p>
                  </div>
                </div>
              ))}
              <div className="absolute inset-x-0 bottom-7 mx-auto flex max-w-7xl items-center gap-4 px-5 lg:bottom-8 lg:gap-6 lg:px-8">
                <div className="flex items-center gap-2">
                  {steps.map((step, index) => (
                    <span key={step.number} data-story-marker data-active={index === 0} className="h-1 w-8 bg-white/30 transition-colors data-[active=true]:bg-neon-blue lg:w-12" />
                  ))}
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/75 lg:text-xs lg:tracking-[0.2em]">Scroll to discover</span>
              </div>
            </div>
            <div className="sr-only">
              {steps.map((step) => (
                <article key={step.number}>
                  <h3>Step {step.number}: {step.title}</h3>
                  <p>{step.alt}</p>
                  <p>{step.description}</p>
                </article>
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto mt-10 max-w-7xl space-y-12 px-5 lg:mt-16 lg:grid lg:grid-cols-3 lg:gap-8 lg:space-y-0 lg:px-8">
            {steps.map((step, index) => (
              <article key={step.number}>
                <div className="relative aspect-[4/3] overflow-hidden bg-black">
                  <Image src={step.image} alt={step.alt} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover" style={{ objectPosition: index === 0 ? '35% center' : 'center' }} />
                  <span aria-hidden="true" className="absolute bottom-4 left-5 font-display text-5xl font-black text-white/80">{step.number}</span>
                </div>
                <div className="pt-5">
                  <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-neon-blue">Step {step.number} / 03</p>
                  <h3 className="font-display text-2xl font-black uppercase leading-tight text-foreground sm:text-3xl">{step.title}</h3>
                  <p className="mt-4 max-w-md text-base leading-relaxed text-light-grey sm:text-lg">{step.description}</p>
                </div>
              </article>
            ))}
          </div>
        )}
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <Reveal className="relative mt-14 overflow-hidden bg-cobalt px-6 py-9 sm:mt-16 sm:px-10 sm:py-11 lg:flex lg:items-end lg:justify-between lg:gap-8 lg:px-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-white/75">Your first workout is on us</p>
            <h3 className="mt-3 max-w-3xl font-display text-3xl font-black uppercase leading-none tracking-tight text-white sm:text-4xl">
              Your first round starts here.
            </h3>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/90 sm:text-base">
              No experience. No pressure. Just show up and we&apos;ll take care of the rest.
            </p>
          </div>
          <Link
            href="/free-trial#book"
            data-analytics-event="trial_cta_click"
            className="mt-6 inline-flex min-h-12 shrink-0 items-center justify-center gap-3 bg-white px-6 py-3 text-sm font-bold uppercase tracking-wide text-black transition-colors hover:bg-light-grey focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:mt-0"
          >
            Book your free trial <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
