import Image from 'next/image'

const experiences = [
  {
    number: '01',
    label: 'Daily programme',
    title: 'A fresh workout every day',
    src: '/gallery/tenrounds-coach-member-lunge-guidance.png',
    alt: 'A TENROUNDS coach guiding a member through a dumbbell lunge',
  },
  {
    number: '02',
    label: 'Coach-led',
    title: 'Coaching that comes to you',
    src: '/gallery/tenrounds-coach-member-bag-work.png',
    alt: 'A TENROUNDS coach assisting a member at a heavy bag',
  },
  {
    number: '03',
    label: 'Functional training',
    title: 'Full-body fitness',
    src: '/gallery/tenrounds-member-kettlebell-training.png',
    alt: 'A TENROUNDS member training with a kettlebell',
  },
  {
    number: '04',
    label: 'Weekly challenges',
    title: 'Goals worth chasing',
    src: '/gallery/tenrounds-weekly-challenges-leaderboard.png',
    alt: 'TENROUNDS weekly challenge leaderboard',
  },
]

export function Experience() {
  return (
    <section id="experience" className="home-story-scene relative isolate overflow-hidden bg-background">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(0,71,255,0.13),transparent_68%)]" />
      <div className="relative mx-auto flex h-full w-full max-w-7xl flex-col justify-center px-5 py-12 lg:px-8">
        <div className="max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-neon-blue">More than a workout</p>
          <h2 className="mt-3 font-display text-3xl font-black uppercase leading-[0.96] tracking-tight text-balance text-white sm:text-5xl lg:text-6xl">
            Your workout. <span className="text-neon-blue">Already planned.</span>
            <br />Your coach. <span className="text-neon-blue">Always there.</span>
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-light-grey sm:text-base">
            Everything you need to train, improve and stay motivated is built into your membership.
          </p>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3 sm:mt-8 sm:grid-cols-4 sm:gap-4">
          {experiences.map((item) => (
            <article key={item.number} className="group overflow-hidden border border-neon-blue/20 bg-[#090b10]">
              <div className="relative aspect-[5/4] overflow-hidden">
                <Image src={item.src} alt={item.alt} fill sizes="(min-width: 1024px) 23vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10" />
                <span className="absolute left-3 top-3 font-display text-xs font-black tracking-[0.16em] text-white">{item.number}</span>
              </div>
              <div className="p-3 sm:p-4">
                <p className="text-[8px] font-bold uppercase tracking-[0.13em] text-neon-blue sm:text-[9px]">{item.label}</p>
                <h3 className="mt-1.5 font-display text-xs font-black uppercase leading-tight text-white sm:text-sm lg:text-base">{item.title}</h3>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-3 divide-x divide-white/10 border-y border-white/10 bg-white/[0.025] py-3">
          <div className="px-3 text-center">
            <p className="font-display text-sm font-black uppercase text-white sm:text-base">Live heart rate</p>
            <p className="mt-1 text-[9px] uppercase tracking-wide text-white/50">See your effort</p>
          </div>
          <div className="px-3 text-center">
            <p className="font-display text-sm font-black uppercase text-white sm:text-base">Effort zones</p>
            <p className="mt-1 text-[9px] uppercase tracking-wide text-white/50">Push and recover</p>
          </div>
          <div className="px-3 text-center">
            <p className="font-display text-sm font-black uppercase text-white sm:text-base">Visible progress</p>
            <p className="mt-1 text-[9px] uppercase tracking-wide text-white/50">See improvement</p>
          </div>
        </div>
      </div>
    </section>
  )
}
