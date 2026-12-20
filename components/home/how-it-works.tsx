import Image from 'next/image'
import { DoorOpen, MonitorPlay, Timer } from 'lucide-react'

const steps = [
  {
    icon: DoorOpen,
    step: '01',
    cue: 'ARRIVE',
    title: 'Walk in.',
    desc: 'No fixed class times. Simply arrive during opening hours and a coach will get you started.',
    image: '/gallery/tenrounds-exterior-frontage.png',
    alt: 'TENROUNDS gym exterior with illuminated signage',
  },
  {
    icon: MonitorPlay,
    step: '02',
    cue: 'MOVE',
    title: 'Start round one.',
    desc: 'Follow the screen while your coach keeps you moving through focused work and recovery.',
    image: '/gallery/tenrounds-round-timer-heart-rate-board.png',
    alt: 'TENROUNDS workout screen showing the round timer and live member heart rates',
  },
  {
    icon: Timer,
    step: '03',
    cue: 'FINISH',
    title: 'Get on with your day.',
    desc: 'Thirty minutes of guided training. Leave feeling stronger, energised and ready for what is next.',
    image: '/gallery/tenrounds-photoshoot-member-boxing-gloves-smile.jpg',
    alt: 'A smiling TENROUNDS member wearing boxing gloves',
  },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="home-story-scene relative isolate overflow-hidden border-y border-white/[0.06] bg-charcoal">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(0,71,255,0.14),transparent_65%)]" />
      <div className="relative mx-auto flex h-full w-full max-w-7xl flex-col justify-center px-5 py-12 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-neon-blue">How it works</p>
          <h2 className="mt-3 font-display text-4xl font-black uppercase leading-[0.94] tracking-tight text-balance text-white sm:text-5xl lg:text-6xl">
            Walk in. Work hard.<br />Get on with it.
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-light-grey sm:text-base">
            Your workout is planned. Your coach is there. All you have to do is show up.
          </p>
        </div>

        <div className="mt-7 grid gap-3 sm:grid-cols-3 sm:gap-4 lg:mt-9">
          {steps.map((item) => (
            <article key={item.step} className="group relative flex min-h-0 flex-col overflow-hidden border border-white/10 bg-[#0b0b0d]">
              <div className="relative aspect-[16/8] overflow-hidden sm:aspect-[5/3]">
                <Image src={item.image} alt={item.alt} fill sizes="(min-width: 1024px) 31vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/10" />
                <span className="absolute left-4 top-3 font-display text-sm font-black tracking-[0.18em] text-[#f4d84a]">{item.step}</span>
                <span className="absolute right-4 top-4 text-[9px] font-bold uppercase tracking-[0.18em] text-white/80">{item.cue}</span>
              </div>
              <div className="flex flex-1 flex-col p-4 lg:p-5">
                <div className="flex items-center gap-2 text-neon-blue">
                  <item.icon className="size-4" aria-hidden="true" />
                  <span className="text-[9px] font-bold uppercase tracking-[0.18em]">{item.cue}</span>
                </div>
                <h3 className="mt-2 font-display text-xl font-black uppercase leading-tight text-white lg:text-2xl">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-light-grey lg:text-sm">{item.desc}</p>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-5 flex items-center gap-3 border-t border-white/10 pt-4">
          <span className="font-display text-2xl font-black text-neon-blue">30</span>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/65">Minutes. 10 rounds. All heart.</p>
        </div>
      </div>
    </section>
  )
}
