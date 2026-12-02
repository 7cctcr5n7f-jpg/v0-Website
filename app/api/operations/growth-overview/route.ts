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
type AggregateRow = { timestamp?: string; visitors?: number; pageviews?: number }
type ReferrerVisit = { referrerHostname?: string; visitors?: number; pageviews?: number; key?: string }

function validDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value + 'T00:00:00Z')
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}
function dateKey(value: Date | string) { return ymdInJohannesburg(new Date(value)) }
function bucketKey(date: string, granularity: 'day' | 'week' | 'month') {
  if (granularity === 'month') return date.slice(0, 7) + '-01'
  if (granularity === 'week') {
    const value = new Date(date + 'T12:00:00Z')
    value.setUTCDate(value.getUTCDate() - ((value.getUTCDay() + 6) % 7))
    return value.toISOString().slice(0, 10)
  }
  return date
}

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
  if (!row || typeof row.visitors !== 'number' || typeof row.pageviews !== 'number') throw new Error('Vercel Web Analytics returned an unexpected visitor-count response.')
  return row
}
async function visitTrend(startDate: string, endDate: string, granularity: 'day' | 'week' | 'month', filter?: string) {
  const data = await vercelQuery<AggregateRow[]>('visits/aggregate', startDate, endDate, {
    by: granularity, limit: '100', ...(filter ? { filter } : {}),
  })
  return (Array.isArray(data) ? data : []).map(row => ({
    bucket: row.timestamp ? bucketKey(ymdInJohannesburg(new Date(row.timestamp)), granularity) : '',
    visitors: Number(row.visitors || 0),
    pageviews: Number(row.pageviews || 0),
  })).filter(row => row.bucket)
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
  let body: { startDate?: unknown; endDate?: unknown; preset?: unknown }
  try { body = await request.json() } catch { return NextResponse.json({ error: 'Invalid reporting window.' }, { status: 400 }) }
  const { startDate, endDate, preset } = body
  if (!validDate(startDate) || !validDate(endDate) || startDate > endDate) return NextResponse.json({ error: 'Choose a valid reporting window.' }, { status: 400 })
  const days = (Date.parse(endDate + 'T00:00:00Z') - Date.parse(startDate + 'T00:00:00Z')) / 86400000 + 1
  if (days > 370) return NextResponse.json({ error: 'Choose a reporting window of 370 days or less.' }, { status: 400 })
  // Keep the reporting grain tied to the selected preset, not just the
  // number of days: daily for 7/30 days, weekly for 3 months, monthly for 6/12 months.
  // This also keeps daily Vercel Analytics queries below its 62-day limit.
  const granularity: 'day' | 'week' | 'month' =
    preset === 'week' || preset === 'month' ? 'day'
      : preset === '3months' ? 'week'
        : preset === '6months' || preset === '12months' ? 'month'
          : days <= 62 ? 'day' : days <= 190 ? 'week' : 'month'

  try {
    const [website, trialPage, websiteTrend, trialTrend, referrers, bookings, signups] = await Promise.all([
      visitCount(startDate, endDate),
      visitCount(startDate, endDate, FREE_TRIAL_FILTER),
      visitTrend(startDate, endDate, granularity),
      visitTrend(startDate, endDate, granularity, FREE_TRIAL_FILTER),
      vercelQuery<ReferrerVisit[]>('visits/aggregate', startDate, endDate, { by: 'referrerHostname', limit: '100' }),
      db.select().from(trialBookings),
      db.select().from(membershipSignups),
    ])

    const trendMap = new Map<string, { bucket: string; visitors: number; pageviews: number; trialVisitors: number; trialPageviews: number; bookings: number; members: number }>()
    const ensure = (bucket: string) => {
      if (!trendMap.has(bucket)) trendMap.set(bucket, { bucket, visitors: 0, pageviews: 0, trialVisitors: 0, trialPageviews: 0, bookings: 0, members: 0 })
      return trendMap.get(bucket)!
    }
    for (const row of websiteTrend) {
      const item = ensure(row.bucket); item.visitors = row.visitors; item.pageviews = row.pageviews
    }
    for (const row of trialTrend) {
      const item = ensure(row.bucket); item.trialVisitors = row.visitors; item.trialPageviews = row.pageviews
    }
    for (const booking of bookings) {
      const date = dateKey(booking.createdAt)
      if (date >= startDate && date <= endDate) ensure(bucketKey(date, granularity)).bookings += 1
    }
    for (const signup of signups) {
      const date = dateKey(signup.createdAt)
      if (date >= startDate && date <= endDate) ensure(bucketKey(date, granularity)).members += 1
    }
    const trend = [...trendMap.values()].sort((a, b) => a.bucket.localeCompare(b.bucket))

    const channelMap = new Map<string, { channel: string; visitors: number; pageviews: number }>()
    for (const row of (Array.isArray(referrers) ? referrers : [])) {
      const channel = classifyReferrer(row.referrerHostname || row.key || '')
      const item = channelMap.get(channel) || { channel, visitors: 0, pageviews: 0 }
      item.visitors += Number(row.visitors || 0)
      item.pageviews += Number(row.pageviews || 0)
      channelMap.set(channel, item)
    }
    const channels = [...channelMap.values()].sort((a, b) => b.visitors - a.visitors)
    const totalBookings = bookings.filter(row => { const date = dateKey(row.createdAt); return date >= startDate && date <= endDate }).length
    const totalMembers = signups.filter(row => { const date = dateKey(row.createdAt); return date >= startDate && date <= endDate }).length

    return NextResponse.json({
      property: 'Vercel Web Analytics · production',
      dateRange: { startDate, endDate, preset: typeof preset === 'string' ? preset : 'custom', days, granularity },
      refreshedAt: new Date().toISOString(),
      totals: { visitors: website.visitors, pageviews: website.pageviews, trialVisitors: trialPage.visitors, trialPageviews: trialPage.pageviews, bookings: totalBookings, members: totalMembers },
      channels, trend,
      notes: [
        'Website and trial-page visitors are Vercel Web Analytics unique visitors for the selected period. Vercel visitor identifiers reset daily, so this is not a count of deduplicated people across the full period.',
        'Trend grouping follows the selected preset: daily for last week and last month, weekly for 3 months, and monthly for 6 and 12 months. Visitor counts in separate buckets are not additive unique people.',
        'Trial bookings are counted on the booking record creation date, not the future appointment date. New members are counted on membership signup creation date.',
        'Google, social and direct acquisition groups use referring hostnames. Google Search Console organic clicks are a separate measure; direct and privacy-stripped referrers may not always be identifiable.',
      ],
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not load the growth overview.'
    const status = message.includes('not configured') ? 503 : 502
    return NextResponse.json({ error: message }, { status })
  }
}
