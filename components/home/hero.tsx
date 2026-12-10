import Image from 'next/image'
import Link from 'next/link'
import { ArrowDown, ArrowRight, Clock3 } from 'lucide-react'

export function Hero() {
  return (
    <section className="relative isolate flex min-h-[760px] flex-col justify-end overflow-hidden bg-black sm:min-h-[820px] lg:min-h-[min(900px,100svh)]">
      <Image
        src="/hero-home.png"
        alt="A TENROUNDS member smiling as she trains with a coach"
        fill
        priority
        sizes="100vw"
        className="object-cover object-[32%_center] sm:object-[52%_center] lg:object-[59%_center]"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/75 to-black/15" />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/30" />

      <div className="relative mx-auto flex w-full max-w-7xl flex-1 items-center px-5 pb-12 pt-28 sm:pb-16 lg:px-8">
        <div className="max-w-[23rem] sm:max-w-3xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/50 bg-black/40 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-white backdrop-blur sm:text-sm">
            <Clock3 className="size-4" aria-hidden="true" />
            Your 30-minute coached workout
          </p>

          <h1 className="mt-7 max-w-4xl font-display font-black uppercase leading-[0.88] tracking-[-0.055em] text-balance">
            <span className="block text-2xl text-white sm:text-5xl lg:text-6xl">
              Your membership
            </span>
            <span className="mt-1 block text-xl text-white/80 sm:mt-2 sm:text-4xl lg:text-5xl">
              should come with
            </span>
            <span className="mt-2 block text-5xl text-white sm:text-7xl lg:text-8xl">
              <span className="text-neon-blue">More</span>
            </span>
            <span className="mt-1 block text-2xl text-white sm:mt-2 sm:text-5xl lg:text-6xl">
              than a key tag.
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-white/85 sm:text-lg">
            Just show up. Your workout is planned, a coach is on the floor, and your first session
            is free.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/free-trial"
              className="group inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-cobalt px-8 py-4 text-sm font-black uppercase tracking-wide text-accent-foreground transition-all hover:bg-neon-blue hover:blue-glow focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon-blue"
            >
              Book your free trial
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex min-h-14 items-center justify-center gap-3 rounded-full border border-neon-blue/70 bg-black/35 px-8 py-4 text-sm font-bold uppercase tracking-wide text-white backdrop-blur transition-colors hover:bg-cobalt focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon-blue"
            >
              See how it works
              <ArrowDown className="size-4 text-neon-blue" aria-hidden="true" />
            </a>
          </div>

          <p className="mt-4 text-sm text-white/70">
            No need to know boxing. All fitness levels are welcome.
          </p>
        </div>
      </div>

      <div className="relative border-t border-white/15 bg-black/65 backdrop-blur">
        <div className="mx-auto grid max-w-7xl grid-cols-3 divide-x divide-white/15 px-5 lg:px-8">
          {[
            { value: '30 MIN', label: 'Full-body workout' },
            { value: '10 ROUNDS', label: 'Structured stations' },
            { value: 'NO CLASSES', label: 'Train on your time' },
          ].map((item) => (
            <div key={item.label} className="px-2 py-4 text-center sm:py-5">
              <p className="font-display text-sm font-black uppercase tracking-wide text-white sm:text-xl">
                {item.value}
              </p>
              <p className="mt-1 text-[10px] uppercase tracking-wider text-white/60 sm:text-xs">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
