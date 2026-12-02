import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { trialBookings, membershipSignups } from '@/lib/db/schema'
import { isOperationsAuthed } from '@/lib/operations-auth'
import { ymdInJohannesburg } from '@/lib/trial-conversion'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const PROJECT_ID = 'prj_DIBm3OOPBpElmYcj5MZyt6ct39vk'
const TEAM_ID = 'team_qi6ojsUiGfhb4tJghfTjsnIe'
const FREE_TRIAL_FILTER = "requestPath eq '/free-trial'"

type VisitCount = { visitors: number; pageviews: number }
type DailyVisit = { timestamp?: string; visitors?: number; pageviews?: number }
type ReferrerVisit = { referrerHostname?: string; visitors?: number; pageviews?: number; key?: string }

function validDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value + 'T00:00:00Z')
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function monthStart(value: string) { return value.slice(0, 7) + '-01' }
function nextMonth(value: string) {
  const date = new Date(monthStart(value) + 'T00:00:00Z')
  date.setUTCMonth(date.getUTCMonth() + 1)
  return date.toISOString().slice(0, 10)
}
function dateKey(value: Date | string) { return ymdInJohannesburg(new Date(value)) }

async function vercelQuery<T>(endpoint: string, startDate: string, endDate: string, extra: Record<string, string> = {}) {
  const token = process.env.VERCEL_ANALYTICS_TOKEN
  if (!token?.trim()) throw new Error('Vercel Web Analytics is not configured. Add VERCEL_ANALYTICS_TOKEN to the Production and Preview environments, then redeploy.')
  const url = new URL('https://api.vercel.com/v1/query/web-analytics/' + endpoint)
  url.searchParams.set('projectId', PROJECT_ID)
  url.searchParams.set('teamId', TEAM_ID)
  url.searchParams.set('since', startDate)
  url.searchParams.set('until', endDate)
  for (const [key, value] of Object.entries(extra)) url.searchParams.set(key, value)
  const response = await fetch(url, { headers: { Authorization: 'Bearer ' + token }, cache: 'no-store' })
  const body = await response.json() as { data?: T | T[]; error?: { message?: string }; message?: string }
  if (!response.ok) throw new Error(body.error?.message || body.message || 'Vercel Web Analytics returned HTTP ' + response.status + '.')
  return body.data
}

async function visitCount(startDate: string, endDate: string, filter?: string): Promise<VisitCount> {
  const data = await vercelQuery<VisitCount>('visits/count', startDate, endDate, filter ? { filter } : {})
  const row = Array.isArray(data) ? data[0] : data
  if (!row || typeof row.visitors !== 'number' || typeof row.pageviews !== 'number') {
    throw new Error('Vercel Web Analytics returned an unexpected visitor-count response.')
  }
  return row
}

async function dailyVisits(startDate: string, endDate: string, filter?: string) {
  const data = await vercelQuery<DailyVisit[]>('visits/aggregate', startDate, endDate, {
    by: 'day',
    ...(filter ? { filter } : {}),
    limit: '100',
  })
  return (Array.isArray(data) ? data : []).map(row => ({
    date: row.timestamp ? ymdInJohannesburg(new Date(row.timestamp)) : '',
    visitors: Number(row.visitors || 0),
    pageviews: Number(row.pageviews || 0),
  })).filter(row => row.date)
}

function classifyReferrer(hostname: string) {
  const host = hostname.toLowerCase().replace(/^www\./, '')
  if (!host || ['(direct)', 'direct', '(not set)', 'not set', '(none)'].includes(host)) return 'Direct'
  if (host.includes('google') && !host.includes('tagassistant') && !host.includes('googleusercontent')) return 'Google'
  if (/(facebook|instagram|tiktok|linkedin|pinterest|twitter|youtube|threads|whatsapp)\./.test(host) || host === 'x.com' || host.endsWith('.x.com')) return 'Social'
  return 'Other referral'
}

export async function POST(request: Request) {
  if (!(await isOperationsAuthed())) return NextResponse.json({ error: 'Please sign in to Operations again.' }, { status: 401 })
  let body: { startDate?: unknown; endDate?: unknown }
  try { body = await request.json() } catch { return NextResponse.json({ error: 'Invalid reporting window.' }, { status: 400 }) }
  const { startDate, endDate } = body
  if (!validDate(startDate) || !validDate(endDate) || startDate > endDate) return NextResponse.json({ error: 'Choose a valid reporting window.' }, { status: 400 })
  const days = (Date.parse(endDate + 'T00:00:00Z') - Date.parse(startDate + 'T00:00:00Z')) / 86400000
  if (days > 92) return NextResponse.json({ error: 'Choose a reporting window of 93 days or less.' }, { status: 400 })

  try {
    const monthRanges: Array<{ month: string; startDate: string; endDate: string }> = []
    for (let cursor = monthStart(startDate); cursor <= endDate; cursor = nextMonth(cursor)) {
      const monthEnd = new Date(nextMonth(cursor) + 'T00:00:00Z')
      monthEnd.setUTCDate(monthEnd.getUTCDate() - 1)
      monthRanges.push({
        month: cursor.slice(0, 7),
        startDate: cursor < startDate ? startDate : cursor,
        endDate: monthEnd.toISOString().slice(0, 10) > endDate ? endDate : monthEnd.toISOString().slice(0, 10),
      })
    }

    const [website, trialPage, websiteDaily, trialDaily, referrers, bookings, signups, monthlyVisits] = await Promise.all([
      visitCount(startDate, endDate),
      visitCount(startDate, endDate, FREE_TRIAL_FILTER),
      dailyVisits(startDate, endDate),
      dailyVisits(startDate, endDate, FREE_TRIAL_FILTER),
      vercelQuery<ReferrerVisit[]>('visits/aggregate', startDate, endDate, { by: 'referrerHostname', limit: '100' }),
      db.select().from(trialBookings),
      db.select().from(membershipSignups),
      Promise.all(monthRanges.map(async range => {
        const [site, trial] = await Promise.all([
          visitCount(range.startDate, range.endDate),
          visitCount(range.startDate, range.endDate, FREE_TRIAL_FILTER),
        ])
        return { month: range.month, visitors: site.visitors, pageviews: site.pageviews, trialVisitors: trial.visitors, trialPageviews: trial.pageviews }
      })),
    ])

    const dailyMap = new Map<string, { date: string; visitors: number; pageviews: number; trialVisitors: number; trialPageviews: number; bookings: number; members: number }>()
    const ensure = (date: string) => {
      if (!dailyMap.has(date)) dailyMap.set(date, { date, visitors: 0, pageviews: 0, trialVisitors: 0, trialPageviews: 0, bookings: 0, members: 0 })
      return dailyMap.get(date)!
    }
    for (const row of websiteDaily) {
      const item = ensure(row.date)
      item.visitors = row.visitors
      item.pageviews = row.pageviews
    }
    for (const row of trialDaily) {
      const item = ensure(row.date)
      item.trialVisitors = row.visitors
      item.trialPageviews = row.pageviews
    }
    for (const booking of bookings) {
      const date = dateKey(booking.createdAt)
      if (date >= startDate && date <= endDate) ensure(date).bookings += 1
    }
    for (const signup of signups) {
      const date = dateKey(signup.createdAt)
      if (date >= startDate && date <= endDate) ensure(date).members += 1
    }
    for (let cursor = new Date(startDate + 'T00:00:00Z'); cursor <= new Date(endDate + 'T00:00:00Z'); cursor.setUTCDate(cursor.getUTCDate() + 1)) {
      ensure(cursor.toISOString().slice(0, 10))
    }
    const daily = [...dailyMap.values()].sort((a, b) => a.date.localeCompare(b.date))

    const monthly = monthRanges.map(range => {
      const traffic = monthlyVisits.find(row => row.month === range.month)
      const monthBookings = bookings.filter(row => {
        const date = dateKey(row.createdAt)
        return date >= range.startDate && date <= range.endDate
      }).length
      const members = signups.filter(row => {
        const date = dateKey(row.createdAt)
        return date >= range.startDate && date <= range.endDate
      }).length
      return {
        month: range.month,
        visitors: traffic?.visitors || 0,
        sessions: 0,
        pageviews: traffic?.pageviews || 0,
        trialVisitors: traffic?.trialVisitors || 0,
        trialSessions: 0,
        trialPageviews: traffic?.trialPageviews || 0,
        bookings: monthBookings,
        members,
      }
    })

    const channelMap = new Map<string, { channel: string; visitors: number; pageviews: number }>()
    for (const row of (Array.isArray(referrers) ? referrers : [])) {
      const hostname = row.referrerHostname || row.key || ''
      const channel = classifyReferrer(hostname)
      const item = channelMap.get(channel) || { channel, visitors: 0, pageviews: 0 }
      item.visitors += Number(row.visitors || 0)
      item.pageviews += Number(row.pageviews || 0)
      channelMap.set(channel, item)
    }
    const channels = [...channelMap.values()].sort((a, b) => b.visitors - a.visitors)

    return NextResponse.json({
      property: 'Vercel Web Analytics · production',
      dateRange: { startDate, endDate },
      refreshedAt: new Date().toISOString(),
      totals: {
        visitors: website.visitors,
        sessions: 0,
        pageviews: website.pageviews,
        trialVisitors: trialPage.visitors,
        trialSessions: 0,
        trialPageviews: trialPage.pageviews,
        bookings: daily.reduce((sum, row) => sum + row.bookings, 0),
        members: daily.reduce((sum, row) => sum + row.members, 0),
      },
      channels,
      monthly,
      daily,
      notes: [
        'Website visitors and free-trial page visitors are unique visitors reported by Vercel Web Analytics, not GA4 active users.',
        'Monthly visitor counts are queried independently for each month. Do not add daily visitor counts to calculate monthly unique visitors because Vercel visitor identifiers reset daily.',
        'Google, social and direct acquisition groups use referring hostnames. Referrer categories can overlap and may not cover visitors whose browser or privacy settings omit referrer information.',
        'Google Search Console clicks are a separate organic-search measure and are not added to website visitors.',
        'Trial bookings are counted on the booking record creation date, not the future appointment date.',
        'New members are counted on the membership signup creation date.',
      ],
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not load the growth overview.'
    const status = message.includes('not configured') ? 503 : 502
    return NextResponse.json({ error: message }, { status })
  }
}
