'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Infinity as InfinityIcon, Sun, Users, Check, ArrowRight, Sparkles, Lock, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  accessTiers,
  contractLengths,
  trustPoints,
  formatRand,
  computePricing,
  includesGloves,
  OFF_PEAK_HOURS,
  type AccessTier,
  type ContractLength,
} from '@/lib/memberships'

const iconMap = {
  infinity: InfinityIcon,
  sun: Sun,
  users: Users,
}

function StepBadge({ n, label }: { n: number; label: string }) {
  return (
    <div className="mb-2.5 flex items-center gap-3 lg:mb-5">
      <span className="flex size-6 items-center justify-center rounded-full bg-cobalt font-display text-sm font-bold text-accent-foreground lg:size-7">
        {n}
      </span>
      <span className="font-display text-sm font-bold uppercase tracking-widest text-light-grey">
        {label}
      </span>
    </div>
  )
}

export function MembershipFinder({
  discounts = {},
  tiers = accessTiers,
}: {
  discounts?: Record<string, number>
  tiers?: AccessTier[]
}) {
  const finderRef = useRef<HTMLDivElement>(null)
  const summaryRef = useRef<HTMLDivElement>(null)
  const stickyBarRef = useRef<HTMLDivElement>(null)
  const [finderInView, setFinderInView] = useState(false)
  const [summaryInView, setSummaryInView] = useState(false)
  const [stickyBarBlocked, setStickyBarBlocked] = useState(false)
  const stickySummaryVisible = finderInView && !summaryInView && !stickyBarBlocked
  const [tierId, setTierId] = useState<AccessTier['id']>('anytime')
  const [membershipId, setMembershipId] = useState<string>('anytime-twice')
  const [length, setLength] = useState<ContractLength>(12)

  useEffect(() => {
    const finder = finderRef.current
    if (!finder) return

    const finderObserver = new IntersectionObserver(
      ([entry]) => setFinderInView(entry.isIntersecting),
      { rootMargin: '-8% 0px -8% 0px' },
    )
    finderObserver.observe(finder)
    return () => finderObserver.disconnect()
  }, [])

  useEffect(() => {
    const summary = summaryRef.current
    if (!summary) return

    const observer = new IntersectionObserver(
      ([entry]) => setSummaryInView(entry.isIntersecting && entry.intersectionRatio >= 0.1),
      { rootMargin: '0px 0px -120px 0px', threshold: [0, 0.1] },
    )
    observer.observe(summary)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const finder = finderRef.current
    const stickyBar = stickyBarRef.current
    if (!finder || !stickyBar) return

    let frame = 0
    const updateBlockedState = () => {
      const stickyTop = window.innerHeight - stickyBar.offsetHeight
      const blocked = [...finder.querySelectorAll<HTMLButtonElement>('button[aria-pressed]')].some((element) => {
        const rect = element.getBoundingClientRect()
        return rect.bottom > stickyTop && rect.top < window.innerHeight
      })
      setStickyBarBlocked(blocked)
    }
    const scheduleUpdate = () => {
      window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(updateBlockedState)
    }

    scheduleUpdate()
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
    }
  }, [tierId, membershipId, length])

  useEffect(() => {
    document.body.classList.toggle('membership-sticky-visible', stickySummaryVisible)
    return () => document.body.classList.remove('membership-sticky-visible')
  }, [stickySummaryVisible])

  useEffect(() => {
    document.body.classList.toggle('membership-summary-visible', summaryInView)
    return () => document.body.classList.remove('membership-summary-visible')
  }, [summaryInView])

  useEffect(() => {
    const controlsBlockStickyArea = finderInView && stickyBarBlocked && !summaryInView
    document.body.classList.toggle('membership-controls-blocked', controlsBlockStickyArea)
    return () => document.body.classList.remove('membership-controls-blocked')
  }, [finderInView, stickyBarBlocked, summaryInView])

  const tier = useMemo(() => tiers.find((t) => t.id === tierId)!, [tierId, tiers])
  const membership = useMemo(
    () => tier.memberships.find((m) => m.id === membershipId) ?? tier.memberships[0],
    [tier, membershipId],
  )

  function selectTier(next: AccessTier) {
    setTierId(next.id)
    setMembershipId(next.memberships[0].id)
  }

  const discountPercent = discounts[membership.id] ?? 0
  const pricing = computePricing(membership, length, discountPercent)
  const perMember = tier.perMember
  const gloves = includesGloves(tier, membership, length)
  const isOffPeak = tier.id === 'off-peak' || membership.id.includes('offpeak')

  // Carry the live selection (incl. any special discount) to the signup page.
  const joinHref = `/signup?${new URLSearchParams({
    m: membership.id,
    len: String(length),
    fee: String(pricing.monthly),
  }).toString()}`

  function viewPlan() {
    document.getElementById('membership-summary')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  return (
    <div
      ref={finderRef}
      className="mx-auto max-w-6xl pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-0"
    >
      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr] lg:items-start lg:gap-8">
        {/* LEFT: configurator */}
        <div className="space-y-5 lg:space-y-8">
          {/* STEP 1 */}
          <div>
            <StepBadge n={1} label="Select Access Type" />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
              {tiers.map((t) => {
                const Icon = iconMap[t.icon]
                const active = t.id === tierId
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => selectTier(t)}
                    className={cn(
                      'group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2.5 gap-y-0 rounded-xl border p-2.5 text-left transition-all duration-200 sm:p-3',
                      active
                        ? 'border-neon-blue bg-cobalt/10 blue-glow'
                        : 'border-steel bg-card hover:border-neon-blue/60',
                    )}
                    aria-pressed={active}
                  >
                    <Icon
                      className={cn(
                        'row-span-2 size-5 shrink-0 transition-colors sm:size-5',
                        active ? 'text-neon-blue' : 'text-light-grey group-hover:text-neon-blue',
                      )}
                    />
                    <span className="col-start-2 row-start-1 min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="font-display text-sm font-bold uppercase leading-tight tracking-tight text-foreground sm:text-sm">
                          {t.name}
                        </span>
                        {active && <Check className="ml-auto size-4 shrink-0 text-neon-blue" aria-hidden="true" />}
                      </span>
                    </span>
                    <span className="col-start-2 col-span-2 row-start-2 mt-0.5 text-[11px] leading-snug text-light-grey sm:text-xs">
                      {t.tagline}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* STEP 2 */}
          <div>
            <StepBadge n={2} label="Select Frequency" />
            <div
              className={cn(
                'grid grid-cols-2 gap-1.5 sm:gap-3',
                tier.memberships.length > 2 && 'sm:grid-cols-4',
              )}
            >
              {tier.memberships.map((m) => {
                const active = m.id === membership.id
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMembershipId(m.id)}
                    className={cn(
                      'group flex min-h-11 flex-col rounded-xl border p-2 text-center transition-all duration-200 sm:p-3 sm:text-left',
                      active
                        ? 'border-neon-blue bg-cobalt/10 blue-glow'
                        : 'border-steel bg-card hover:border-neon-blue/60',
                    )}
                    aria-pressed={active}
                  >
                    <span className="flex flex-col items-center gap-1 sm:flex-row sm:gap-2.5">
                      <span
                        className={cn(
                          'flex size-4 shrink-0 items-center justify-center rounded-full border-2 transition-colors sm:size-[18px]',
                          active ? 'border-neon-blue bg-neon-blue' : 'border-steel',
                        )}
                      >
                        {active && <Check className="size-2.5 text-background" />}
                      </span>
                      <span className="font-display text-[11px] font-bold uppercase leading-tight tracking-tight text-foreground sm:text-sm sm:normal-case sm:font-semibold sm:tracking-normal">
                        {m.name}
                      </span>
                    </span>
                    <span className="mt-2 hidden text-xs leading-relaxed text-light-grey sm:block">
                      {m.blurb}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* STEP 3 */}
          <div>
            <StepBadge n={3} label="Select Contract Length" />
            <div className="grid grid-cols-3 gap-1 rounded-xl border border-steel bg-card p-1">
              {contractLengths.map((c) => {
                const active = c.value === length
                return (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setLength(c.value)}
                    className={cn(
                      'relative min-h-11 rounded-lg py-1.5 text-center transition-all duration-200 sm:py-2',
                      active
                        ? 'bg-cobalt text-accent-foreground ring-1 ring-neon-blue'
                        : 'text-light-grey hover:bg-cobalt/10 hover:text-foreground',
                    )}
                    aria-pressed={active}
                  >
                    <span className="flex items-center justify-center gap-1">
                      {active && <Check className="size-4" aria-hidden="true" />}
                      <span className="font-display text-xs font-bold uppercase sm:text-sm">{c.label}</span>
                    </span>
                    <span
                      className={cn(
                        'mt-0.5 block text-[8px] font-semibold uppercase tracking-wide sm:text-[9px]',
                        active ? 'text-accent-foreground/80' : 'text-neon-blue',
                      )}
                    >
                      {c.badge ?? '\u00a0'}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* RIGHT: result card */}
        <div
          ref={summaryRef}
          id="membership-summary"
          className="scroll-mt-24 lg:sticky lg:top-24"
        >
          <div className="glass overflow-hidden rounded-2xl">
            {/* badges */}
            <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto border-b border-steel/60 bg-cobalt/10 px-4 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:px-6 sm:py-4">
              {length === 6 && (
                <Badge icon={<Sparkles className="size-3.5" />}>Most Popular</Badge>
              )}
              {length === 12 && (
                <Badge icon={<Sparkles className="size-3.5" />}>Best Value</Badge>
              )}
              {perMember && <Badge>Train Together &amp; Save</Badge>}

            </div>

            <div className="px-5 py-5 sm:px-6 sm:py-6">
              <p className="font-display text-sm font-bold uppercase tracking-widest text-neon-blue">
                {tier.name}
              </p>
              <h3 className="mt-1 font-display text-3xl font-extrabold uppercase tracking-tight text-foreground">
                {membership.name}
              </h3>
              <p className="mt-1 text-sm text-light-grey">{length} Month Contract</p>

              {/* price */}
              <div className="mt-6">
                {pricing.hasDiscount && (
                  <div className="mb-3">
                    <p className="mb-1.5 font-display text-[10px] font-black uppercase tracking-[0.18em] text-amber-300">
                      Limited-time member offer
                    </p>
                    <div className="flex items-center gap-3">
                      <span className="font-display text-2xl font-bold tracking-tight text-light-grey line-through">
                        {formatRand(pricing.listMonthly)}
                      </span>
                      <span className="inline-flex items-center rounded-md bg-amber-400 px-3 py-1.5 font-display text-sm font-black uppercase tracking-wide text-zinc-950 shadow-[0_0_20px_rgba(251,191,36,0.4)] ring-1 ring-amber-200">
                        <strong className="text-xl leading-none">{pricing.discountPercent}%</strong>
                        <span className="ml-1">Off</span>
                      </span>
                    </div>
                  </div>
                )}
                <p className="flex items-end gap-2" aria-live="polite" aria-atomic="true">
                  <span
                    key={`${membership.id}-${length}-${pricing.monthly}`}
                    className={cn(
                      'membership-price-in animate-[membership-price-in_260ms_ease-out] font-display text-5xl font-black tracking-tight text-glow',
                      pricing.hasDiscount ? 'text-neon-green' : 'text-foreground',
                    )}
                  >
                    {formatRand(pricing.monthly)}
                  </span>
                  <span className="pb-1.5 text-sm text-light-grey">
                    {perMember ? '/ month per person' : '/ month'}
                  </span>
                </p>
                {length > 3 && pricing.contractSaving > 0 && !pricing.hasDiscount && (
                  <p className="mt-2 text-sm font-medium text-neon-blue">
                    Save {formatRand(pricing.contractSaving)}/month vs the 3-month plan
                  </p>
                )}
                {length > 3 && pricing.contractSaving > 0 && pricing.hasDiscount && (
                  <p className="mt-2 text-sm font-medium text-neon-blue">
                    Save {formatRand(pricing.contractSaving)}/month vs the 3-month plan
                    {' + '}save {formatRand(pricing.specialSaving)}/month with special
                  </p>
                )}
                {length === 3 && pricing.hasDiscount && (
                  <p className="mt-2 text-sm font-medium text-neon-blue">
                    Save {formatRand(pricing.listTotalContract - pricing.totalContract)} over 3 months with special
                  </p>
                )}
                {perMember && (
                  <p className="mt-1 text-xs text-light-grey">
                    Total for both members: {formatRand(pricing.monthly * 2)} / month
                  </p>
                )}
              </div>

              {/* off-peak hours notice */}
              {isOffPeak && (
                <div className="mt-6 flex items-center gap-3 rounded-xl border border-neon-blue/40 bg-cobalt/10 p-3">
                  <Clock className="size-5 shrink-0 text-neon-blue" />
                  <p className="text-xs leading-relaxed text-light-grey">
                    Off-Peak sessions can only be used between{' '}
                    <span className="font-semibold text-foreground">{OFF_PEAK_HOURS}</span> (off-peak
                    hours).
                  </p>
                </div>
              )}

              {/* free gloves perk */}
              {gloves ? (
                <div className="green-glow relative mt-6 flex items-center gap-4 overflow-hidden rounded-xl border-2 border-neon-green/70 bg-neon-green/10 p-3">
                  <span className="absolute right-0 top-0 rounded-bl-lg bg-neon-green px-2.5 py-1 font-display text-[10px] font-black uppercase tracking-widest text-background">
                    Free Gift
                  </span>
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-background ring-1 ring-neon-green/50">
                    <Image
                      src="/boxing-gloves-perk.png"
                      alt="Free TENROUNDS boxing gloves"
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 pr-12">
                    <p className="flex items-center gap-1.5 font-display text-sm font-extrabold uppercase tracking-wide text-neon-green">
                      <Sparkles className="size-3.5" /> Free Boxing Gloves
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-light-grey">
                      Included free with this {length}-month plan — yours to keep.
                    </p>
                  </div>
                </div>
              ) : isOffPeak ? (
                <div className="mt-6 flex items-center gap-3 rounded-xl border border-steel bg-background/60 p-3">
                  <Lock className="size-5 shrink-0 text-light-grey" />
                  <p className="text-xs leading-relaxed text-light-grey">
                    Free boxing gloves are included on 6 &amp; 12-month{' '}
                    <span className="text-foreground">Anytime</span> and{' '}
                    <span className="text-foreground">Pair-Up</span> plans — not available on
                    Off-Peak access.
                  </p>
                </div>
              ) : (
                <div className="mt-6 flex items-center gap-3 rounded-xl border border-dashed border-neon-green/50 bg-neon-green/5 p-3">
                  <Sparkles className="size-5 shrink-0 text-neon-green" />
                  <p className="text-xs leading-relaxed text-light-grey">
                    Choose a <span className="text-foreground">6 or 12-month</span> contract to
                    unlock <span className="font-semibold text-neon-green">free boxing gloves</span>.
                  </p>
                </div>
              )}

              {/* trust points */}
              <ul className="mt-6 space-y-2 border-t border-steel/60 pt-5">
                {isOffPeak && (
                  <li className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <Clock className="size-4 shrink-0 text-neon-blue" />
                    Sessions usable {OFF_PEAK_HOURS} (off-peak hours)
                  </li>
                )}
                {trustPoints.map((point) => (
                  <li key={point} className="flex items-center gap-2 text-sm text-light-grey">
                    <Check className="size-4 shrink-0 text-neon-blue" />
                    {point}
                  </li>
                ))}
              </ul>

              {/* CTAs */}
              <div className="mt-6 space-y-3">
                <Link
                  href="/free-trial"
                  className="flex items-center justify-center gap-2 rounded-lg bg-cobalt px-5 py-3.5 font-display text-sm font-bold uppercase tracking-wide text-accent-foreground transition-all hover:bg-neon-blue hover:blue-glow"
                >
                  Book Your Free Trial <ArrowRight className="size-4" />
                </Link>
                <Link
                  href={joinHref}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-steel px-5 py-3.5 font-display text-sm font-bold uppercase tracking-wide text-foreground transition-colors hover:border-neon-blue hover:text-neon-blue"
                >
                  Join TENROUNDS <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div
        className={cn(
          'membership-sticky-bar fixed inset-x-0 bottom-0 z-40 border-t border-neon-blue/30 bg-background/95 backdrop-blur-md transition-transform duration-300 lg:hidden',
          stickySummaryVisible
            ? 'translate-y-0'
            : 'pointer-events-none translate-y-full',
        )}
        ref={stickyBarRef}
        aria-hidden={!stickySummaryVisible}
      >
        <div className="membership-sticky-content mx-auto flex max-w-xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-display text-xl font-black leading-none text-foreground">
              {formatRand(pricing.monthly)}
              <span className="ml-1 text-[10px] font-semibold text-light-grey">/mo</span>
            </p>
            <p className="mt-1 truncate text-[11px] leading-tight text-light-grey">
              {membership.name} · {length} mo{perMember ? ' · per member' : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={viewPlan}
            tabIndex={stickySummaryVisible ? 0 : -1}
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-md bg-cobalt px-3 text-xs font-bold uppercase tracking-wide text-white transition-colors hover:bg-neon-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-blue"
          >
            View plan <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}

function Badge({
  children,
  icon,
  highlight,
}: {
  children: React.ReactNode
  icon?: React.ReactNode
  highlight?: boolean
}) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide sm:gap-1.5 sm:text-xs',
        highlight
          ? 'bg-neon-blue text-background'
          : 'border border-neon-blue/40 text-neon-blue',
      )}
    >
      {icon}
      {children}
    </span>
  )
}
