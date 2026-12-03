'use server'

import { revalidatePath } from 'next/cache'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { blockedDays, trialBookings } from '@/lib/db/schema'
import { sendEmail } from '@/lib/email'
import { business } from '@/lib/business'
import { sendGroupAlert, getWhatsappSettings } from '@/lib/whatsapp'
import {
  addDaysToDateString,
  formatDateLong,
  parseDateString,
  slotToMinutes,
  todayDateString,
  validSlotsForDay,
  minutesSinceMidnightInJohannesburg,
} from '@/lib/trial-slots'

export type BookingState = {
  ok: boolean
  error?: string
  recorded?: boolean
  confirmation?: {
    fullName: string
    appointmentDate: string
    appointmentTime: string
    confirmationEmailSent: boolean
  }
}

export type TrialAvailabilityResult =
  | { ok: true; slots: string[]; nextAvailableDate?: string }
  | { ok: false; slots: string[]; error: string }

const UPTIVO_LINK = 'https://uptivo.page.link/XX5n'

function slotsForDate(dateString: string, unavailableDays: ReadonlySet<string>, now = new Date()) {
  const date = parseDateString(dateString)
  const today = todayDateString()
  const lastBookableDay = addDaysToDateString(today, 90)
  if (!date || dateString < today || dateString > lastBookableDay || unavailableDays.has(dateString)) {
    return []
  }

  const slots = validSlotsForDay(date.getDay())
  if (dateString !== today) return slots
  const nowMinutes = minutesSinceMidnightInJohannesburg(now)
  return slots.filter((slot) => slotToMinutes(slot) > nowMinutes)
}

async function unavailableTrialDays() {
  const rows = await db.select({ day: blockedDays.day }).from(blockedDays)
  return new Set(rows.map((row) => row.day))
}

export async function getAvailableTrialSlots(dateString: string): Promise<TrialAvailabilityResult> {
  try {
    const unavailableDays = await unavailableTrialDays()
    const slots = slotsForDate(dateString, unavailableDays)
    if (slots.length > 0) return { ok: true, slots }
    return { ok: true, slots, nextAvailableDate: findNextAvailableDate(dateString, unavailableDays) }
  } catch (error) {
    console.error('[trial] failed to load available slots:', error)
    return { ok: false, slots: [], error: 'We could not check that day just now. Please try again.' }
  }
}

function findNextAvailableDate(dateString: string, unavailableDays: ReadonlySet<string>) {
  const today = todayDateString()
  const start = dateString >= today ? dateString : today
  const firstOffset = dateString >= today ? 1 : 0
  for (let offset = firstOffset; offset <= 90; offset += 1) {
    const candidate = addDaysToDateString(start, offset)
    if (slotsForDate(candidate, unavailableDays).length > 0) return candidate
  }
  return undefined
}

// Spam: URLs, emoji, or clearly non-name characters in the name field.
const SPAM_NAME_RE = /https?:\/\/|bit\.ly|www\.|\.com|\.net|[\p{Emoji_Presentation}\p{Extended_Pictographic}]/u
const SOUTH_AFRICAN_MOBILE_RE = /^(?:0[6-8]\d{8}|27[6-8]\d{8})$/

function isValidSouthAfricanMobile(phone: string) {
  return /^\+?[\d\s()-]+$/.test(phone) &&
    SOUTH_AFRICAN_MOBILE_RE.test(phone.replace(/\D/g, ''))
}

export async function submitTrialBooking(
  _prev: BookingState,
  formData: FormData,
): Promise<BookingState> {
  // Honeypot — bots fill hidden fields, real users never see this input.
  const honeypot = String(formData.get('website') ?? '')
  if (honeypot) return { ok: true } // Silently succeed so bots don't know they were blocked.

  const fullName = String(formData.get('fullName') ?? '').trim()
  const email = String(formData.get('email') ?? '').trim()
  const phone = String(formData.get('phone') ?? '').trim()
  const appointmentDate = String(formData.get('appointmentDate') ?? '').trim()
  const appointmentTime = String(formData.get('appointmentTime') ?? '').trim()
  const agreementsAccepted = formData.get('agreementsAccepted') === 'true'
  const attribution = {
    utmSource: String(formData.get('utmSource') ?? '').slice(0, 200),
    utmMedium: String(formData.get('utmMedium') ?? '').slice(0, 200),
    utmCampaign: String(formData.get('utmCampaign') ?? '').slice(0, 200),
    utmContent: String(formData.get('utmContent') ?? '').slice(0, 200),
    utmTerm: String(formData.get('utmTerm') ?? '').slice(0, 200),
    landingPage: String(formData.get('landingPage') ?? '').slice(0, 500),
    referrer: String(formData.get('referrer') ?? '').slice(0, 1000),
  }

  // Server-side validation (don't trust the client).
  if (!fullName || !email || !phone || !appointmentDate || !appointmentTime) {
    return { ok: false, error: 'Please complete all fields.' }
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return { ok: false, error: 'Please enter a valid email address.' }
  }
  if (!isValidSouthAfricanMobile(phone)) {
    return { ok: false, error: 'Please enter a valid South African mobile number.' }
  }

  // Reject spam names containing URLs, emoji or other non-name content.
  if (SPAM_NAME_RE.test(fullName)) {
    return { ok: false, error: 'Please enter your real full name.' }
  }

  // Reject bookings more than 90 days in the future (bots book years ahead).
  const parsedDate = parseDateString(appointmentDate)
  if (parsedDate && appointmentDate > addDaysToDateString(todayDateString(), 90)) {
    return { ok: false, error: 'Bookings cannot be made more than 90 days in advance.' }
  }
  if (parsedDate && appointmentDate < todayDateString()) {
    return { ok: false, error: 'Please select a date that has not passed.' }
  }

  // Rate limit: max 3 bookings per email address per calendar day.
  const { and, gte } = await import('drizzle-orm')
  const todayStart = new Date(`${todayDateString()}T00:00:00+02:00`)
  let recentBookings: { id: number }[]
  try {
    recentBookings = await db
      .select({ id: trialBookings.id })
      .from(trialBookings)
      .where(and(eq(trialBookings.email, email.toLowerCase()), gte(trialBookings.createdAt, todayStart)))
  } catch (error) {
    console.error('[trial] failed to check the booking attempt limit:', error)
    return { ok: false, error: 'We could not verify your booking just now. Please try again.' }
  }
  if (recentBookings.length >= 3) {
    return { ok: false, error: 'Too many booking attempts. Please try again tomorrow or contact us directly.' }
  }
  if (!agreementsAccepted) {
    return { ok: false, error: 'All agreements must be accepted.' }
  }
  if (!parseDateString(appointmentDate)) {
    return { ok: false, error: 'Please select a valid date.' }
  }
  let currentSlots: string[]
  try {
    currentSlots = slotsForDate(appointmentDate, await unavailableTrialDays())
  } catch (error) {
    console.error('[trial] failed to verify current availability:', error)
    return { ok: false, error: 'We could not verify that time just now. Please try again.' }
  }
  if (!currentSlots.includes(appointmentTime)) {
    return { ok: false, error: 'That date or workout time is no longer available. Please choose another.' }
  }

  try {
    await db.insert(trialBookings).values({
      fullName,
      email,
      phone,
      appointmentDate,
      appointmentTime,
      agreementsAccepted,
      ...attribution,
    })
  } catch (err) {
    console.error('[v0] Failed to save trial booking:', err)
    return { ok: false, error: 'Something went wrong saving your booking. Please try again.' }
  }

  const dateLong = formatDateLong(appointmentDate)

  // Notifications are best-effort; the saved booking remains confirmed if email delivery fails.
  const memberEmail = await sendEmail({
    to: email,
    subject: 'Your trial at TENROUNDS has been booked!',
    replyTo: business.email,
    text: `Hi ${fullName},

We hereby confirm your booking at TENROUNDS on ${dateLong} at ${appointmentTime}.

Rock up in your active gear, a bottle of water and leave the rest to us!
Location: ${business.address.street}, ${business.address.suburb}, ${business.address.city}, ${business.address.postalCode}
Directions: ${business.directionsLink}

Save time and click on the link below, download the TENROUNDS app, so that we can assign a heart rate monitor to your profile before arrival.
${UPTIVO_LINK}

Looking forward to seeing you!!!

Kind regards,
TENROUNDS Team`,
  })
  if (!memberEmail.ok) {
    console.error('[trial] booking saved but member confirmation email was not sent:', memberEmail.error)
  }

  const businessEmail = await sendEmail({
    to: business.email,
    subject: 'New Trial Booking',
    replyTo: email,
    text: `A new trial booking has been submitted.

Full Name: ${fullName}
Email: ${email}
Contact Number: ${phone}
Booking Date: ${dateLong}
Booking Time: ${appointmentTime}`,
  })
  if (!businessEmail.ok) {
    console.error('[trial] booking saved but TENROUNDS notification email was not sent:', businessEmail.error)
  }

  try {
    revalidatePath('/admin')
  } catch (error) {
    console.error('[trial] booking saved but admin data could not be refreshed:', error)
  }

  // WhatsApp group alert — best-effort, never blocks the success response.
  try {
    const waSettings = await getWhatsappSettings()
    await sendGroupAlert(
      { name: fullName, date: dateLong, time: appointmentTime, phone, email },
      waSettings,
    )
  } catch (err) {
    console.error('[trial] whatsapp group alert failed:', err)
  }

  return {
    ok: true,
    recorded: true,
    confirmation: {
      fullName,
      appointmentDate,
      appointmentTime,
      confirmationEmailSent: memberEmail.ok,
    },
  }
}
