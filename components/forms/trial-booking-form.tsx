'use client'

import { useActionState, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Loader2,
  MapPin,
  ShieldCheck,
} from 'lucide-react'
import { FormLegalNotice } from '@/components/form-legal-notice'
import { ContactEmailLink, ContactPhoneLink, DirectionsLink } from '@/components/contact-links'
import { cn } from '@/lib/utils'
import { business, fullAddress, whatsappHref } from '@/lib/business'
import {
  addDaysToDateString,
  formatDateLong,
  parseDateString,
  slotGroupsForDay,
  slotToMinutes,
  todayDateString,
} from '@/lib/trial-slots'
import {
  getAvailableTrialSlots,
  submitTrialBooking,
  type BookingState,
} from '@/app/actions/trial'
import { trackFunnelEvent, useFunnelMilestones } from '@/lib/analytics'

const AGREEMENTS = [
  {
    id: 'safety',
    title: 'Safety Agreement',
    body: 'I agree to comply with all rules imposed by TENROUNDS regarding the use of the facilities and equipment. I understand and agree that TENROUNDS is not responsible for property that is lost, stolen, or damaged while in, on, or about the premises. I understand that the individuals helping me are not personal trainers and only there to motivate and support me and I will not hold any of them liable for any actions. I also understand that loud music will be played at the facility.',
  },
  {
    id: 'risk',
    title: 'Risk Agreement',
    body: 'I acknowledge and accept that participating in open gym activities involves inherent risks, including but not limited to falls, collisions, and equipment-related accidents. I agree to assume all such risks and waive any claims against the facility, its owners, instructors, or staff for any injuries or damages incurred during open gym activities.',
  },
  {
    id: 'liability',
    title: 'Liability Waiver',
    body: 'I understand and agree that I am participating in the open gym sessions at my own risk and hereby waive any claims against the facility, its owners, instructors, or staff for injuries sustained during these sessions. I release them from any liability for any injury, illness, or harm that may occur while using the facilities or equipment.',
  },
] as const

const initialState: BookingState = { ok: false }
const steps = ['Choose your workout', 'Your details', 'Confirm your booking']
const periods = ['Morning', 'Afternoon / Evening'] as const

type CampaignAttribution = {
  utmSource: string
  utmMedium: string
  utmCampaign: string
  utmContent: string
  utmTerm: string
  landingPage: string
  referrer: string
}

const emptyAttribution: CampaignAttribution = {
  utmSource: '',
  utmMedium: '',
  utmCampaign: '',
  utmContent: '',
  utmTerm: '',
  landingPage: '',
  referrer: '',
}

function toDateString(date: Date) {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function startOfWeek(date: Date) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7))
  return start
}

function addDays(date: Date, count: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + count)
}

function isValidEmail(value: string) {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value.trim())
}

function isValidSouthAfricanMobile(value: string) {
  return /^\+?[\d\s()-]+$/.test(value) &&
    /^(?:0[6-8]\d{8}|27[6-8]\d{8})$/.test(value.replace(/\D/g, ''))
}

function calendarLink(date: string, time: string) {
  const start = `${date.replaceAll('-', '')}T${time.replace(':', '')}00`
  const endMinutes = slotToMinutes(time) + 30
  const end = `${date.replaceAll('-', '')}T${String(Math.floor(endMinutes / 60)).padStart(2, '0')}${String(endMinutes % 60).padStart(2, '0')}00`
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: 'TENROUNDS free trial',
    dates: `${start}/${end}`,
    ctz: 'Africa/Johannesburg',
    details: 'Your 30-minute coached TENROUNDS workout. Bring activewear and water.',
    location: fullAddress,
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

export function TrialBookingForm({ blockedDays = [] }: { blockedDays?: string[] }) {
  const [state, formAction, pending] = useActionState(submitTrialBooking, initialState)
  const [step, setStep] = useState(1)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [date, setDate] = useState<Date>()
  const [time, setTime] = useState('')
  const [weekStart, setWeekStart] = useState(() => startOfWeek(parseDateString(todayDateString()) ?? new Date()))
  const [activePeriod, setActivePeriod] = useState<'Morning' | 'Afternoon / Evening'>('Morning')
  const [agreed, setAgreed] = useState(false)
  const [showDetailsErrors, setShowDetailsErrors] = useState(false)
  const [availabilityLoading, setAvailabilityLoading] = useState(false)
  const [availableSlots, setAvailableSlots] = useState<string[]>([])
  const [nextAvailableDate, setNextAvailableDate] = useState('')
  const [availabilityError, setAvailabilityError] = useState('')
  const [bookingStarted, setBookingStarted] = useState(false)
  const [detailsStarted, setDetailsStarted] = useState(false)
  const [attribution, setAttribution] = useState<CampaignAttribution>(emptyAttribution)

  const dateString = date ? toDateString(date) : ''
  const detailsValid = Boolean(
    fullName.trim() &&
    isValidEmail(email) &&
    isValidSouthAfricanMobile(phone),
  )

  useEffect(() => {
    function loadAttribution() {
      try {
        if (localStorage.getItem('tenrounds-analytics-consent') !== 'granted') {
          setAttribution(emptyAttribution)
          return
        }
        const key = 'tenrounds-first-touch-attribution'
        const stored = localStorage.getItem(key)
        if (stored) {
          const parsed = JSON.parse(stored) as Partial<CampaignAttribution>
          setAttribution({ ...emptyAttribution, ...parsed })
          return
        }
        const params = new URLSearchParams(window.location.search)
        const captured: CampaignAttribution = {
          utmSource: params.get('utm_source') || '',
          utmMedium: params.get('utm_medium') || '',
          utmCampaign: params.get('utm_campaign') || '',
          utmContent: params.get('utm_content') || '',
          utmTerm: params.get('utm_term') || '',
          landingPage: window.location.pathname,
          referrer: (() => {
            try {
              const url = new URL(document.referrer)
              return `${url.origin}${url.pathname}`
            } catch {
              return ''
            }
          })(),
        }
        localStorage.setItem(key, JSON.stringify(captured))
        setAttribution(captured)
      } catch {
        setAttribution(emptyAttribution)
      }
    }
    loadAttribution()
    window.addEventListener('tenrounds:analytics-consent', loadAttribution)
    return () => window.removeEventListener('tenrounds:analytics-consent', loadAttribution)
  }, [])

  const today = useMemo(() => parseDateString(todayDateString()) ?? new Date(), [])
  const lastBookableDay = useMemo(
    () => parseDateString(addDaysToDateString(todayDateString(), 90)) ?? today,
    [today],
  )
  const currentWeekStart = useMemo(() => startOfWeek(today), [today])
  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)),
    [weekStart],
  )
  const canGoToPreviousWeek = weekStart > currentWeekStart
  const canGoToNextWeek = addDays(weekStart, 7) <= lastBookableDay
  const weekLabel = `${weekDays[0].toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} – ${weekDays[6].toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`
  const blockedDateObjects = useMemo(
    () => blockedDays.map((day) => parseDateString(day)).filter((value): value is Date => !!value),
    [blockedDays],
  )

  useEffect(() => {
    if (!dateString) {
      setAvailableSlots([])
      setNextAvailableDate('')
      setAvailabilityError('')
      return
    }

    let active = true
    setAvailabilityLoading(true)
    setAvailableSlots([])
    setNextAvailableDate('')
    setAvailabilityError('')

    getAvailableTrialSlots(dateString)
      .then((result) => {
        if (!active) return
        if (!result.ok) {
          setAvailabilityError(result.error ?? 'We could not check that day just now. Please try again.')
          return
        }
        setAvailableSlots(result.slots)
        setNextAvailableDate(result.nextAvailableDate ?? '')
        const selectedDate = parseDateString(dateString)
        const availableGroups = selectedDate
          ? slotGroupsForDay(selectedDate.getDay()).filter((group) =>
              group.slots.some((slot) => result.slots.includes(slot)),
            )
          : []
        if (availableGroups.length > 0) {
          setActivePeriod((current) =>
            availableGroups.some((group) => group.label === current)
              ? current
              : availableGroups[0].label,
          )
        }
      })
      .catch((error: unknown) => {
        if (!active) return
        console.error('[trial] availability request failed:', error)
        setAvailabilityError('We could not check that day just now. Please try again.')
      })
      .finally(() => {
        if (active) setAvailabilityLoading(false)
      })

    return () => {
      active = false
    }
  }, [dateString])

  const slotGroups = useMemo(() => {
    if (!date) return []
    const available = new Set(availableSlots)
    return slotGroupsForDay(date.getDay())
      .map((group) => ({ ...group, slots: group.slots.filter((slot) => available.has(slot)) }))
      .filter((group) => group.slots.length > 0)
  }, [availableSlots, date])
  const activeSlotGroup = slotGroups.find((group) => group.label === activePeriod)

  const allAgreed = agreed

  useFunnelMilestones({
    trial_form_start: bookingStarted,
    trial_details_complete: detailsValid,
    trial_slot_selected: Boolean(date && time),
    trial_agreements_complete: allAgreed,
    trial_error: Boolean(state.error),
    trial_success: state.ok && state.recorded === true,
    free_trial_booking_started: bookingStarted,
    free_trial_date_selected: Boolean(date),
    free_trial_time_selected: Boolean(date && time),
    free_trial_details_started: detailsStarted,
    free_trial_details_completed: detailsValid,
    free_trial_consent_completed: allAgreed,
    free_trial_booking_error: Boolean(state.error || availabilityError),
    free_trial_booking_success: state.ok && state.recorded === true,
  })

  if (state.ok && state.recorded === true && state.confirmation) {
    return <SuccessScreen confirmation={state.confirmation} />
  }

  function chooseDate(selectedDate?: Date) {
    setDate(selectedDate)
    setTime('')
    if (selectedDate) {
      setWeekStart(startOfWeek(selectedDate))
      setActivePeriod('Morning')
      setBookingStarted(true)
    }
  }

  function continueToDetails() {
    if (!date || !time || !availableSlots.includes(time)) return
    setStep(2)
  }

  function continueToConfirmation() {
    setShowDetailsErrors(true)
    if (!detailsValid) return
    setStep(3)
  }

  const fullNameError = showDetailsErrors && !fullName.trim()
    ? 'Enter your full name.'
    : ''
  const emailError = showDetailsErrors && email && !isValidEmail(email)
    ? 'Enter a valid email address.'
    : showDetailsErrors && !email
      ? 'Enter your email address.'
      : ''
  const phoneError = showDetailsErrors && phone && !isValidSouthAfricanMobile(phone)
    ? 'Enter a valid South African mobile number.'
    : showDetailsErrors && !phone
      ? 'Enter your mobile number.'
      : ''
  const canContinueToDetails = Boolean(
    date && time && availableSlots.includes(time) && !availabilityLoading,
  )
  const showTimeHint =
    !date ||
    (!availabilityLoading && !availabilityError && slotGroups.length > 0 && !time)

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (step !== 3 || !detailsValid || !agreed) {
          event.preventDefault()
          return
        }
        trackFunnelEvent('trial_submit')
        trackFunnelEvent('free_trial_booking_submitted')
      }}
      className="rounded-2xl border border-steel bg-card p-4 sm:p-7"
      style={{ paddingRight: '4rem' }}
    >
      <input type="hidden" name="fullName" value={fullName} />
      <input type="hidden" name="email" value={email} />
      <input type="hidden" name="phone" value={phone} />
      <input type="hidden" name="appointmentDate" value={dateString} />
      <input type="hidden" name="appointmentTime" value={time} />
      <input type="hidden" name="agreementsAccepted" value={allAgreed ? 'true' : 'false'} />
      <input type="hidden" name="utmSource" value={attribution.utmSource} />
      <input type="hidden" name="utmMedium" value={attribution.utmMedium} />
      <input type="hidden" name="utmCampaign" value={attribution.utmCampaign} />
      <input type="hidden" name="utmContent" value={attribution.utmContent} />
      <input type="hidden" name="utmTerm" value={attribution.utmTerm} />
      <input type="hidden" name="landingPage" value={attribution.landingPage} />
      <input type="hidden" name="referrer" value={attribution.referrer} />
      <input
        type="text"
        name="website"
        defaultValue=""
        aria-hidden="true"
        tabIndex={-1}
        autoComplete="off"
        style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', opacity: 0 }}
      />

      <ol aria-label="Booking progress" className="grid grid-cols-3 gap-2">
        {steps.map((label, index) => {
          const stepNumber = index + 1
          const active = stepNumber === step
          const complete = stepNumber < step
          return (
            <li
              key={label}
              aria-current={active ? 'step' : undefined}
              className={cn(
                'border-t pt-1.5 text-[9px] font-bold uppercase leading-tight sm:text-[10px]',
                active || complete ? 'border-neon-blue text-foreground' : 'border-steel text-mid-grey',
              )}
            >
              <span className="mr-1 text-neon-blue">{String(stepNumber).padStart(2, '0')}</span>
              {label}
            </li>
          )
        })}
      </ol>

      {step === 1 ? (
        <section aria-labelledby="trial-step-one" className="mt-6">
          <h3 id="trial-step-one" className="flex items-center gap-2 font-display text-base font-bold uppercase text-foreground">
            <CalendarDays className="size-4 text-neon-blue" />
            Choose your workout
          </h3>
          <p className="mt-1 text-xs text-light-grey">
            Choose a day this week or use the arrows to view another week.
          </p>

          <div className="mt-3 rounded-xl border border-steel bg-background p-2 sm:p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setWeekStart((current) => addDays(current, -7))}
                disabled={!canGoToPreviousWeek}
                aria-label="Show previous week"
                className="flex size-9 shrink-0 items-center justify-center rounded-md border border-steel text-light-grey transition-colors hover:border-neon-blue/60 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronLeft className="size-4" />
              </button>
              <span className="text-center text-xs font-semibold text-foreground">{weekLabel}</span>
              <button
                type="button"
                onClick={() => setWeekStart((current) => addDays(current, 7))}
                disabled={!canGoToNextWeek}
                aria-label="Show next week"
                className="flex size-9 shrink-0 items-center justify-center rounded-md border border-steel text-light-grey transition-colors hover:border-neon-blue/60 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
            <div
              className="grid gap-1"
              style={{ gridTemplateColumns: 'repeat(7, minmax(0, 1fr))' }}
            >
              {weekDays.map((day) => {
                const dayString = toDateString(day)
                const disabled =
                  day < today ||
                  day > lastBookableDay ||
                  day.getDay() === 0 ||
                  blockedDateObjects.some((blockedDay) => toDateString(blockedDay) === dayString)
                const selected = dateString === dayString

                return (
                  <button
                    type="button"
                    key={dayString}
                    onClick={() => chooseDate(day)}
                    disabled={disabled}
                    aria-label={formatDateLong(dayString)}
                    aria-pressed={selected}
                    className={cn(
                      'flex min-h-12 min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg border px-0.5 text-center transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-blue',
                      selected
                        ? 'border-neon-blue bg-cobalt/20 text-foreground'
                        : 'border-transparent text-light-grey hover:border-neon-blue/50 hover:text-foreground',
                      disabled && 'cursor-not-allowed opacity-30 hover:border-transparent hover:text-light-grey',
                    )}
                  >
                    <span className="text-[8px] font-semibold uppercase leading-none sm:text-[9px]">
                      {day.toLocaleDateString('en-GB', { weekday: 'short' })}
                    </span>
                    <span className="font-display text-sm font-bold leading-none">{day.getDate()}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {date ? (
            <div className="mt-5">
              <h4 className="flex flex-wrap items-center gap-x-2 gap-y-1 font-display text-sm font-bold uppercase text-foreground">
                <Clock className="size-4 text-neon-blue" />
                Workout times
                <span className="font-sans text-xs font-medium normal-case tracking-normal text-light-grey">
                  {formatDateLong(dateString)}
                </span>
              </h4>

              {availabilityLoading ? (
                <p role="status" className="mt-3 flex items-center gap-2 text-sm text-light-grey">
                  <Loader2 className="size-4 animate-spin" /> Checking available times…
                </p>
              ) : availabilityError ? (
                <p role="alert" className="mt-3 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                  {availabilityError}
                </p>
              ) : slotGroups.length > 0 ? (
                <div className="mt-3">
                  <div className="grid grid-cols-2 rounded-lg border border-steel bg-background p-1" role="group" aria-label="Choose a time of day">
                    {periods.map((period) => {
                      const available = slotGroups.some((group) => group.label === period)
                      const selected = activePeriod === period
                      return (
                        <button
                          key={period}
                          type="button"
                          aria-pressed={selected}
                          disabled={!available}
                          onClick={() => setActivePeriod(period)}
                          className={cn(
                            'min-h-10 rounded-md px-2 text-[10px] font-bold uppercase leading-tight transition-colors sm:text-xs',
                            selected
                              ? 'bg-cobalt text-foreground'
                              : 'text-light-grey hover:text-foreground',
                            !available && 'cursor-not-allowed opacity-35 hover:text-light-grey',
                          )}
                        >
                          {period}
                        </button>
                      )
                    })}
                  </div>
                  {activeSlotGroup ? (
                    <div className="mt-3">
                      <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6 sm:gap-2">
                        {activeSlotGroup.slots.map((slot) => {
                          const selected = time === slot
                          return (
                            <button
                              type="button"
                              key={slot}
                              onClick={() => {
                                setTime(slot)
                                setBookingStarted(true)
                              }}
                              aria-pressed={selected}
                              className={cn(
                                'min-h-9 rounded-md border px-1 py-1 text-[11px] font-semibold tabular-nums transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-blue sm:text-xs',
                                selected
                                  ? 'border-neon-blue bg-cobalt/15 text-foreground blue-glow'
                                  : 'border-steel bg-background text-light-grey hover:border-neon-blue/60 hover:text-foreground',
                              )}
                            >
                              {slot}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="mt-3 rounded-lg border border-steel bg-background px-4 py-3 text-sm text-light-grey">
                  <p>
                    {date.getDay() === 0
                      ? 'The studio is closed on Sundays.'
                      : 'There are no workout times left on this day.'}
                  </p>
                  {nextAvailableDate ? (
                    <button
                      type="button"
                      onClick={() => chooseDate(parseDateString(nextAvailableDate) ?? undefined)}
                      className="mt-2 font-semibold text-neon-blue underline underline-offset-4 hover:text-foreground"
                    >
                      Choose the next available day: {formatDateLong(nextAvailableDate)}
                    </button>
                  ) : null}
                </div>
              )}
            </div>
          ) : null}

          {date && time ? (
            <div className="mt-5 rounded-xl border border-neon-blue/40 bg-cobalt/10 p-4">
              <p className="font-display text-xs font-bold uppercase tracking-wide text-neon-blue">Your free trial</p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm text-foreground">
                <span>{formatDateLong(dateString)}</span>
                <span>{time}</span>
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-steel/70 pt-2 text-xs text-light-grey">
                <span>30-minute coached workout</span>
                <span className="font-display font-bold text-foreground">R0.00</span>
              </div>
            </div>
          ) : null}

          {!availabilityLoading && !availabilityError && slotGroups.length > 0 && !time ? (
            <p id="trial-time-hint" className="mt-3 text-center text-xs text-light-grey">
              Select a workout time to continue.
            </p>
          ) : !date ? (
            <p id="trial-time-hint" className="mt-3 text-center text-xs text-light-grey">
              Choose a day to see available workout times.
            </p>
          ) : null}
          <button
            type="button"
            onClick={continueToDetails}
            disabled={!canContinueToDetails}
            aria-describedby={showTimeHint ? 'trial-time-hint' : undefined}
            className={cn(
              'group mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-md px-6 py-3.5 font-display text-sm font-bold uppercase tracking-wide transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-blue',
              canContinueToDetails
                ? 'bg-neon-blue text-foreground hover:bg-cobalt'
                : 'cursor-not-allowed bg-steel text-mid-grey',
            )}
          >
            Continue <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </button>
        </section>
      ) : null}

      {step === 2 ? (
        <section aria-labelledby="trial-step-two" className="mt-6">
          <h3 id="trial-step-two" className="font-display text-base font-bold uppercase text-foreground">
            Your details
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-light-grey">
            Your coach will use these details to prepare for your visit and confirm your booking.
          </p>
          <BookingSummary date={dateString} time={time} compact />

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <TextInput
              id="trial-full-name"
              label="Full name"
              value={fullName}
              onChange={setFullName}
              placeholder="Thando Mokoena"
              autoComplete="name"
              error={fullNameError}
              className="sm:col-span-2"
              onFocus={() => setDetailsStarted(true)}
            />
            <TextInput
              id="trial-email"
              label="Email address"
              type="email"
              value={email}
              onChange={setEmail}
              placeholder="you@email.com"
              autoComplete="email"
              error={emailError}
              onFocus={() => setDetailsStarted(true)}
            />
            <TextInput
              id="trial-phone"
              label="Mobile number"
              type="tel"
              value={phone}
              onChange={setPhone}
              placeholder="+27 82 123 4567"
              autoComplete="tel"
              error={phoneError}
              onFocus={() => setDetailsStarted(true)}
            />
          </div>

          <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <button type="button" disabled={pending} onClick={() => setStep(1)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-steel px-5 py-3 text-sm font-bold text-foreground transition-colors hover:border-neon-blue disabled:opacity-50">
              <ArrowLeft className="size-4" /> Back to workout
            </button>
            <button type="button" disabled={pending} onClick={continueToConfirmation} className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-cobalt px-6 py-3 font-display text-sm font-bold uppercase tracking-wide text-accent-foreground transition-colors hover:bg-neon-blue disabled:opacity-50">
              Continue <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </section>
      ) : null}

      {step === 3 ? (
        <section aria-labelledby="trial-step-three" className="mt-6">
          <h3 id="trial-step-three" className="font-display text-base font-bold uppercase text-foreground">
            Your free TENROUNDS session
          </h3>
          <BookingSummary date={dateString} time={time} name={fullName} />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-steel pt-3">
            <span className="text-sm text-light-grey">Price</span>
            <span className="font-display text-xl font-black text-foreground">R0.00</span>
          </div>

          <div className="mt-5 rounded-xl border border-steel bg-background p-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-neon-blue" />
              <div className="min-w-0">
                <h4 className="font-display text-sm font-bold uppercase text-foreground">Safety and liability agreement</h4>
                <label htmlFor="trial-agreement" className="mt-3 flex cursor-pointer items-start gap-3">
                  <input
                    id="trial-agreement"
                    type="checkbox"
                    checked={agreed}
                    onChange={(event) => {
                      setAgreed(event.target.checked)
                    }}
                    className="mt-1 size-4 shrink-0 accent-[var(--color-neon-blue)]"
                    required
                  />
                  <span className="text-sm leading-relaxed text-foreground">
                    I have read and agree to the TENROUNDS safety, risk and liability agreement.
                  </span>
                </label>
                <details className="group mt-3 border-t border-steel/70 pt-3">
                  <summary className="cursor-pointer text-xs font-bold text-neon-blue underline-offset-4 hover:underline">
                    Read the complete agreement
                  </summary>
                  <div className="mt-3 space-y-3 text-xs leading-relaxed text-light-grey">
                    {AGREEMENTS.map((agreement) => (
                      <section key={agreement.id}>
                        <h5 className="mb-1 font-bold uppercase tracking-wide text-foreground">{agreement.title}</h5>
                        <p>{agreement.body}</p>
                      </section>
                    ))}
                  </div>
                </details>
              </div>
            </div>
          </div>

          <FormLegalNotice className="mt-4" />
          <p className="mt-3 text-xs leading-relaxed text-light-grey">
            Your first workout is completely free. No payment details and no obligation to join.
          </p>

          {state.error ? (
            <p role="alert" className="mt-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {state.error}
            </p>
          ) : null}

          {!agreed ? (
            <p className="mt-3 text-xs text-light-grey">Accept the safety and liability agreement to enable booking.</p>
          ) : null}

          <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <button type="button" disabled={pending} onClick={() => setStep(2)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-steel px-5 py-3 text-sm font-bold text-foreground transition-colors hover:border-neon-blue disabled:opacity-50">
              <ArrowLeft className="size-4" /> Back to details
            </button>
            <button
              type="submit"
              disabled={!agreed || pending}
              className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-cobalt px-6 py-3.5 font-display text-sm font-bold uppercase tracking-wide text-accent-foreground transition-colors hover:bg-neon-blue disabled:cursor-not-allowed disabled:opacity-50"
            >
              {pending ? <><Loader2 className="size-4 animate-spin" /> Booking…</> : <>Confirm my free trial <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></>}
            </button>
          </div>
        </section>
      ) : null}
    </form>
  )
}

function BookingSummary({
  date,
  time,
  name,
  compact = false,
}: {
  date: string
  time: string
  name?: string
  compact?: boolean
}) {
  return (
    <dl className={cn('mt-4 grid gap-2 rounded-xl border border-steel bg-background p-4 text-sm sm:grid-cols-2', compact && 'text-xs')}>
      {name ? <SummaryItem label="Name" value={name} /> : null}
      <SummaryItem label="Date" value={date ? formatDateLong(date) : 'Choose a date'} />
      <SummaryItem label="Time" value={time || 'Choose a time'} />
      {!compact ? (
        <>
          <div className="sm:col-span-2">
            <dt className="flex items-center gap-1 text-xs text-light-grey"><MapPin className="size-3.5" /> Location</dt>
            <dd className="mt-1">
              <DirectionsLink className="font-semibold text-neon-blue underline underline-offset-4 hover:text-foreground">
                {fullAddress}
              </DirectionsLink>
            </dd>
          </div>
          <SummaryItem label="Duration" value="30 minutes" />
        </>
      ) : null}
    </dl>
  )
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-light-grey">{label}</dt>
      <dd className="mt-1 font-semibold text-foreground">{value}</dd>
    </div>
  )
}

function TextInput({
  id,
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  className = '',
  autoComplete,
  error,
  onFocus,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  type?: 'text' | 'email' | 'tel'
  placeholder?: string
  className?: string
  autoComplete?: string
  error?: string
  onFocus?: () => void
}) {
  const errorId = `${id}-error`
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-xs font-semibold uppercase tracking-wider text-light-grey">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        inputMode={type === 'tel' ? 'tel' : undefined}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onFocus={onFocus}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          'min-h-11 w-full rounded-md border bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-steel focus:border-neon-blue',
          error ? 'border-red-500/70' : 'border-steel',
        )}
      />
      {error ? <p id={errorId} role="alert" className="mt-1 text-xs text-red-300">{error}</p> : null}
    </div>
  )
}

function SuccessScreen({
  confirmation,
}: {
  confirmation: NonNullable<BookingState['confirmation']>
}) {
  const date = formatDateLong(confirmation.appointmentDate)
  const message = `Hi, I have booked a TENROUNDS free trial on ${date} at ${confirmation.appointmentTime}.`
  const mapsHref = business.directionsLink
  const addToCalendar = calendarLink(confirmation.appointmentDate, confirmation.appointmentTime)

  return (
    <section aria-labelledby="trial-success-heading" className="flex flex-col items-center rounded-2xl border border-neon-blue/40 bg-card p-6 text-center blue-glow sm:p-10">
      <CheckCircle2 className="size-14 text-neon-blue" aria-hidden="true" />
      <span className="mt-4 text-xs font-bold uppercase tracking-[0.22em] text-neon-blue">Booking confirmed</span>
      <h2 id="trial-success-heading" className="mt-2 font-display text-3xl font-black uppercase tracking-tight text-foreground sm:text-4xl">
        You&apos;re booked!
      </h2>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-light-grey">
        Your first TENROUNDS session is confirmed. We can&apos;t wait to welcome you.
      </p>

      <dl className="mt-6 w-full max-w-md rounded-xl border border-steel bg-background p-4 text-left">
        <SummaryItem label="Name" value={confirmation.fullName} />
        <div className="mt-3 grid grid-cols-2 gap-3">
          <SummaryItem label="Date" value={date} />
          <SummaryItem label="Time" value={confirmation.appointmentTime} />
        </div>
        <div className="mt-3 border-t border-steel pt-3">
          <dt className="flex items-center gap-1 text-xs text-light-grey"><MapPin className="size-3.5" /> Studio</dt>
          <dd className="mt-1">
            <DirectionsLink className="font-semibold text-neon-blue underline underline-offset-4 hover:text-foreground">{fullAddress}</DirectionsLink>
          </dd>
        </div>
      </dl>

      <div className="mt-4 max-w-md text-sm text-light-grey">
        <p>Allow 30 minutes for your coached workout. Please bring activewear and water.</p>
        <p className="mt-2">
          {confirmation.confirmationEmailSent
            ? 'Your confirmation email is on its way.'
            : 'We could not send your confirmation email. Please contact us using the details below.'}
          {' '}If you have questions, our team is happy to help.
        </p>
      </div>

      <div className="mt-6 flex w-full max-w-md flex-col gap-3">
        <a
          href={addToCalendar}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-steel px-5 py-3 text-sm font-bold text-foreground transition-colors hover:border-neon-blue"
        >
          Add to Google Calendar <ExternalLink className="size-4" aria-hidden="true" />
        </a>
        <a
          href={whatsappHref(message)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center justify-center rounded-md bg-[#25D366] px-5 py-3 text-sm font-bold text-black transition-transform hover:scale-[1.01]"
        >
          Contact us on WhatsApp
        </a>
      </div>

      <p className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-xs text-light-grey">
        <ContactPhoneLink className="underline underline-offset-4 hover:text-neon-blue">{business.phoneDisplay}</ContactPhoneLink>
        <span aria-hidden="true">·</span>
        <ContactEmailLink className="underline underline-offset-4 hover:text-neon-blue">{business.email}</ContactEmailLink>
        <span aria-hidden="true">·</span>
        <a href={mapsHref} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-neon-blue">Directions</a>
      </p>

      <Link href="/" className="mt-6 inline-flex min-h-11 items-center justify-center rounded-md px-5 py-3 text-sm font-bold text-light-grey underline underline-offset-4 hover:text-foreground">
        Back to home
      </Link>
    </section>
  )
}
