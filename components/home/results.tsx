import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { SectionHeading } from '@/components/section-heading'
import { Reveal } from '@/components/reveal'
import { VideoTestimonial } from '@/components/home/video-testimonial'

export function Results() {
  return (
    <section
      id="member-stories"
      className="home-story-scene relative overflow-hidden bg-charcoal pt-12 pb-[4.5rem] sm:py-20 lg:py-28"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-[radial-gradient(ellipse_at_50%_0%,rgba(0,71,255,0.12),transparent_70%)]" />

      <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading
          eyebrow="Member stories"
          title="Progress, One Round At A Time"
          description="Real people. Real progress. Real experiences from members who have made TENROUNDS part of their routine."
        />

        <Reveal className="mt-10 sm:mt-14" variant="scale">
          <article className="overflow-hidden rounded-2xl border border-white/10 bg-[#090b10] md:grid md:grid-cols-[0.8fr_1.2fr]">
            <div className="relative min-w-0 bg-[#07090e]">
              <Image
                src="/izelle-theron-transformation.jpg"
                alt="Izelle Theron smiling, pictured in her TENROUNDS member success story"
                width={720}
                height={1280}
                sizes="(min-width: 768px) 36vw, 100vw"
                className="h-auto w-full object-contain"
              />
            </div>

            <div className="flex min-w-0 flex-col justify-center p-5 sm:p-8 lg:p-10">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-neon-blue sm:text-xs">
                Member success story
              </p>
              <h3 className="mt-2 font-display text-2xl font-black uppercase leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl">
                Izelle Theron
              </h3>
              <p className="mt-4 inline-flex w-fit items-baseline gap-2 border-l-2 border-neon-blue bg-cobalt/10 px-4 py-2">
                <span className="font-display text-3xl font-black uppercase leading-none text-neon-blue sm:text-4xl">
                  15 KG
                </span>
                <span className="text-xs font-bold uppercase tracking-[0.12em] text-white sm:text-sm">
                  lost
                </span>
              </p>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-light-grey sm:text-base">
                Through consistency, determination and the support of her TENROUNDS coaches, Izelle
                has achieved an incredible 15kg transformation.
              </p>

              <div className="mt-6 border-t border-white/10 pt-5">
                <p className="mb-3 text-xs leading-relaxed text-light-grey sm:text-sm">
                  Hear Izelle&apos;s story in her own words.
                </p>
                <VideoTestimonial />
              </div>
            </div>
          </article>
        </Reveal>

        <div className="mt-8 flex flex-col gap-4 border-t border-white/10 pt-6 sm:mt-10 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-xl font-black uppercase tracking-tight text-white sm:text-2xl">
              Your story starts here.
            </h3>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-light-grey">
              Your first workout is on us. Come and experience TENROUNDS for yourself. No pressure.
              No obligation.
            </p>
          </div>
          <Link
            href="/free-trial"
            className="group inline-flex min-h-12 shrink-0 items-center justify-center gap-3 rounded-md bg-cobalt px-6 py-3 text-xs font-black uppercase tracking-wide text-accent-foreground transition-colors hover:bg-neon-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon-blue sm:text-sm"
          >
            Book your free trial
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}
