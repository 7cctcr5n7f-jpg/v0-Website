import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import { Reveal } from '@/components/reveal'

const experiences = [
  {
    number: '01',
    label: 'Daily programme',
    title: 'A fresh workout every day',
    description: 'Different workouts every day. Just follow the screen and get moving.',
    src: '/gallery/tenrounds-member-overhead-strength-exercise.png',
    alt: 'A TENROUNDS member performing an overhead strength exercise during a workout',
    imageClass: 'object-top',
  },
  {
    number: '02',
    label: 'Coach-led',
    title: 'Coaching that comes to you',
    description: 'Real trainers guide your form, motivate you and help you improve.',
    src: '/gallery/tenrounds-coach-member-bag-work.png',
    alt: 'A TENROUNDS coach assisting a member as she practises a punch on a heavy bag',
    imageClass: 'object-[50%_35%]',
  },
  {
    number: '03',
    label: 'Functional training',
    title: 'Full-body fitness',
    description: 'Strength, conditioning and functional movement in a workout built for your whole body.',
    src: '/gallery/tenrounds-coach-member-dumbbell-conditioning.png',
    alt: 'A TENROUNDS trainer coaching a member through a dumbbell floor exercise',
    imageClass: 'object-center',
  },
  {
    number: '04',
    label: 'Weekly challenges',
    title: 'Challenges that keep you going',
    description: 'Friendly competition, weekly challenges and new goals to chase.',
    src: '/gallery/tenrounds-weekly-challenges-leaderboard.png',
    alt: 'TENROUNDS weekly challenge leaderboard showing member rankings and target-zone results',
    imageClass: 'object-center',
  },
]

const trackingBenefits = [
  {
    number: '01',
    title: 'Live heart rate',
    description: 'See your effort in real time.',
  },
  {
    number: '02',
    title: 'Effort zones',
    description: 'Know when to push and recover.',
  },
  {
    number: '03',
    title: 'Visible progress',
    description: 'Watch your fitness improve over time.',
  },
]

export function Experience() {
  return (
    <section
      id="experience"
      className="relative scroll-mt-16 overflow-hidden bg-background pt-16 pb-10 sm:py-20 lg:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-[radial-gradient(ellipse_at_50%_0%,rgba(0,71,255,0.12),transparent_70%)]"
      />

      <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-neon-blue">
            More than a workout
          </p>
          <h2 className="mt-4 max-w-5xl font-display text-3xl font-black uppercase leading-[0.97] tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Your workout. <span className="text-neon-blue">Already planned.</span>
            <br />
            Your coach. <span className="text-neon-blue">Always there.</span>
          </h2>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-light-grey sm:mt-5 sm:text-lg">
            A different full-body workout every day. Your trainer guides you, tracks your effort and
            helps you get the most out of every session.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-4 lg:mt-14 lg:grid-cols-4">
          {experiences.map((experience, index) => (
            <Reveal key={experience.number} delay={index * 70} className="h-full">
              <article className="group h-full overflow-hidden border border-neon-blue/20 bg-[#090b10] transition-colors duration-300 hover:border-neon-blue/60">
                <div
                  className="relative overflow-hidden border-b border-neon-blue/25 bg-[#05070d]"
                  style={{ aspectRatio: '4 / 3' }}
                >
                  <Image
                    src={experience.src}
                    alt={experience.alt}
                    fill
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 50vw"
                    className={`object-cover transition-transform duration-700 group-hover:scale-[1.04] ${experience.imageClass}`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />
                  <span className="absolute left-3 top-3 border border-neon-blue/50 bg-black/70 px-2 py-1 font-display text-xs font-black tracking-[0.16em] text-white sm:left-4 sm:top-4 sm:text-sm">
                    {experience.number}
                  </span>
                </div>
                <div className="p-3 sm:p-4 lg:p-5">
                  <p className="mb-2 font-display text-[8px] font-bold uppercase tracking-[0.14em] text-neon-blue sm:text-[10px]">
                    {experience.number} <span className="text-white/35">/</span> {experience.label}
                  </p>
                  <h3 className="font-display text-xs font-black uppercase leading-tight tracking-wide text-white sm:text-base lg:text-lg">
                    {experience.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-light-grey sm:text-sm">
                    {experience.description}
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <div
          id="heart-rate-monitoring"
          className="relative mt-12 overflow-hidden border border-neon-blue/30 bg-[linear-gradient(135deg,#0b1020_0%,#080b12_50%,#06070a_100%)] shadow-[0_0_70px_-45px_rgba(0,71,255,0.75)] sm:mt-16 lg:mt-20"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-32 -top-32 size-96 rounded-full bg-cobalt/15 blur-3xl"
          />
          <div className="relative grid lg:grid-cols-[0.88fr_1.12fr]">
            <div className="flex flex-col justify-center p-5 sm:p-8 lg:p-10 xl:p-14">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-neon-blue sm:text-xs">
                Your progress
              </p>
              <h3 className="mt-3 font-display text-3xl font-black uppercase leading-[0.95] tracking-tight text-white sm:text-4xl lg:text-5xl">
                See your effort.
                <br />
                <span className="text-neon-blue">Stay motivated.</span>
              </h3>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-light-grey sm:mt-5 sm:text-base">
                Understand your workout as it happens, and stay motivated by the progress you can see.
              </p>

              <div className="mt-6 divide-y divide-white/10 border-y border-white/10 sm:mt-8">
                {trackingBenefits.map((benefit) => (
                  <div
                    key={benefit.number}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-display text-[9px] font-bold tracking-[0.14em] text-neon-blue sm:text-[10px]">
                        {benefit.number}
                      </span>
                      <h4 className="font-display text-[11px] font-black uppercase leading-tight text-white sm:text-sm">
                        {benefit.title}
                      </h4>
                    </div>
                    <p className="text-right text-[10px] leading-relaxed text-light-grey sm:text-xs">
                      {benefit.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <Reveal delay={100} className="flex items-center p-4 pt-0 sm:p-6 sm:pt-0 lg:p-7">
              <div className="relative w-full overflow-hidden border border-white/10 bg-[#060912] shadow-[0_20px_70px_-35px_rgba(0,71,255,0.65)]">
                <div className="relative" style={{ aspectRatio: '1.16 / 1' }}>
                  <Image
                    src="/onscreen-wall.webp"
                    alt="TENROUNDS workout display showing live member heart-rate zones"
                    fill
                    sizes="(min-width: 1024px) 58vw, 100vw"
                    className="object-cover object-[42%_center]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#080b12]/10 via-transparent to-[#080b12]/35" />
                  <div
                    className="absolute bottom-3 right-3 min-w-20 border border-neon-blue/50 shadow-[0_0_35px_-12px_rgba(0,71,255,0.8)] sm:bottom-5 sm:right-5"
                    style={{ width: '24%' }}
                  >
                    <Image
                      src="/heart-rate-watch.png"
                      alt="TENROUNDS heart-rate watch displaying effort zones"
                      width={717}
                      height={912}
                      className="h-auto w-full"
                    />
                  </div>
                  <span className="absolute left-3 top-3 border border-white/20 bg-black/55 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.16em] text-white/80 sm:left-5 sm:top-5 sm:text-[10px]">
                    Live training data
                  </span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        <div className="mt-10 rounded-2xl bg-[#080b12] p-5 sm:mt-12 sm:p-8 lg:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-neon-blue sm:text-sm">
            The TENROUNDS experience
          </p>
          <h3 className="mt-5 font-display text-2xl font-bold uppercase leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl">
            Everything included. <span className="text-neon-blue">Nothing extra.</span>
          </h3>
          <p className="mt-5 text-base leading-relaxed text-light-grey sm:text-lg lg:text-2xl">
            Your workouts are ready. Your coaches are there to guide you. Your progress is tracked.
            Everything you need to get more out of every session.
          </p>
          <ul className="mt-6 grid gap-x-8 gap-y-4 sm:mt-7 sm:grid-cols-2 sm:gap-y-6">
            {[
              'Daily workouts',
              'Coaching included',
              'Live heart-rate tracking',
              'Weekly fitness challenges',
            ].map((benefit) => (
              <li
                key={benefit}
                className="flex items-center gap-4 font-display text-sm font-bold uppercase tracking-wide text-white sm:text-base lg:text-lg"
              >
                <Check className="size-4 shrink-0 text-neon-blue sm:size-5" aria-hidden="true" />
                {benefit}
              </li>
            ))}
          </ul>
          <div className="mt-7 border-t border-steel pt-6 sm:mt-8 sm:pt-8">
            <h4 className="font-display text-2xl font-bold uppercase leading-tight tracking-tight text-white sm:text-3xl">
              One membership. <span className="text-neon-blue">All included.</span>
            </h4>
            <Link
              href="/free-trial"
              className="group mt-5 inline-flex min-h-16 w-full items-center justify-center gap-3 rounded-md bg-cobalt px-6 py-4 text-base font-black uppercase tracking-wide text-accent-foreground transition-colors hover:bg-neon-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon-blue sm:mt-6 sm:min-h-[88px] sm:text-xl"
            >
              Book your free trial
              <ArrowRight className="size-5 transition-transform group-hover:translate-x-1 sm:size-6" aria-hidden="true" />
            </Link>
            <p className="mt-5 text-center text-sm text-light-grey sm:text-base">
              No pressure. No obligation. Your first workout is on us.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
