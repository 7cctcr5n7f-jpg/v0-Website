import { createSign } from 'node:crypto'
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { trialBookings, membershipSignups } from '@/lib/db/schema'
import { isOperationsAuthed } from '@/lib/operations-auth'
import { ymdInJohannesburg } from '@/lib/trial-conversion'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const TOKEN_URL = 'https://oauth2.googleapis.com/token'
const PROPERTY_ID = process.env.GA4_PROPERTY_ID || '338885680'
const SCOPE = 'https://www.googleapis.com/auth/analytics.readonly'

type ReportRow = {
  dimensionValues?: Array<{ value?: string }>
  metricValues?: Array<{ value?: string }>
}

function b64(value: string | Buffer) { return Buffer.from(value).toString('base64url') }

async function getAccessToken() {
  const email = process.env.GA4_SERVICE_ACCOUNT_EMAIL
  const key = process.env.GA4_SERVICE_ACCOUNT_PRIVATE_KEY?.replace(/\\n/g, '\n')
  if (!email?.trim() || !key?.trim()) {
    throw new Error('GA4 credentials are not configured. Add GA4_SERVICE_ACCOUNT_EMAIL and GA4_SERVICE_ACCOUNT_PRIVATE_KEY in the production Vercel project.')
  }
  const now = Math.floor(Date.now() / 1000)
  const unsigned = b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b64(JSON.stringify({
    iss: email, scope: SCOPE, aud: TOKEN_URL, iat: now, exp: now + 3600,
  }))
  const signer = createSign('RSA-SHA256')
  signer.update(unsigned)
  signer.end()
  const assertion = unsigned + '.' + signer.sign(key).toString('base64url')
  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }),
    cache: 'no-store',
  })
  const result = await response.json() as { access_token?: string; error?: string; error_description?: string }
  if (!response.ok || !result.access_token) throw new Error('Google authentication failed: ' + (result.error_description || result.error || 'Unable to obtain access token'))
  return result.access_token
}

async function report(token: string, startDate: string, endDate: string, dimensions: string[], metrics: string[], filter?: unknown) {
  const response = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${PROPERTY_ID}:runReport`, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      dateRanges: [{ startDate, endDate }],
      dimensions: dimensions.map(name => ({ name })),
      metrics: metrics.map(name => ({ name })),
      ...(filter ? { dimensionFilter: filter } : {}),
      keepEmptyRows: true,
      limit: 10000,
    }),
    cache: 'no-store',
  })
  const body = await response.json() as { rows?: ReportRow[]; error?: { message?: string } }
  if (!response.ok) throw new Error(body.error?.message || 'GA4 report failed with HTTP ' + response.status)
  return body.rows || []
}

function exactFilter(fieldName: string, value: string) {
  return { filter: { fieldName, stringFilter: { matchType: 'EXACT', value, caseSensitive: true } } }
}

function validDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value + 'T00:00:00Z')
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function dateKey(value: Date | string) {
  return ymdInJohannesburg(new Date(value))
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
    const [token, bookings, signups] = await Promise.all([
      getAccessToken(),
      db.select().from(trialBookings),
      db.select().from(membershipSignups),
    ])
    const trialFilter = exactFilter('pagePath', '/free-trial')
    const [siteDaily, trialDaily, channels, siteMonthly, trialMonthly, siteTotals, trialTotals] = await Promise.all([
      report(token, startDate, endDate, ['date'], ['activeUsers', 'sessions', 'screenPageViews']),
      report(token, startDate, endDate, ['date'], ['activeUsers', 'sessions', 'screenPageViews'], trialFilter),
      report(token, startDate, endDate, ['sessionSourceMedium'], ['sessions', 'activeUsers']),
      report(token, startDate, endDate, ['yearMonth'], ['activeUsers', 'sessions', 'screenPageViews']),
      report(token, startDate, endDate, ['yearMonth'], ['activeUsers', 'sessions', 'screenPageViews'], trialFilter),
      report(token, startDate, endDate, [], ['activeUsers', 'sessions', 'screenPageViews']),
      report(token, startDate, endDate, [], ['activeUsers', 'sessions', 'screenPageViews'], trialFilter),
    ])

    const dailyMap = new Map<string, { date: string; visitors: number; sessions: number; pageviews: number; trialVisitors: number; trialSessions: number; trialPageviews: number; bookings: number; members: number }>()
    const ensure = (date: string) => {
      if (!dailyMap.has(date)) dailyMap.set(date, { date, visitors: 0, sessions: 0, pageviews: 0, trialVisitors: 0, trialSessions: 0, trialPageviews: 0, bookings: 0, members: 0 })
      return dailyMap.get(date)!
    }
    for (const row of siteDaily) {
      const date = row.dimensionValues?.[0]?.value || ''
      if (!/^\d{8}$/.test(date)) continue
      const iso = date.slice(0,4) + '-' + date.slice(4,6) + '-' + date.slice(6,8)
      const item = ensure(iso)
      item.visitors = Number(row.metricValues?.[0]?.value || 0)
      item.sessions = Number(row.metricValues?.[1]?.value || 0)
      item.pageviews = Number(row.metricValues?.[2]?.value || 0)
    }
    for (const row of trialDaily) {
      const date = row.dimensionValues?.[0]?.value || ''
      if (!/^\d{8}$/.test(date)) continue
      const iso = date.slice(0,4) + '-' + date.slice(4,6) + '-' + date.slice(6,8)
      const item = ensure(iso)
      item.trialVisitors = Number(row.metricValues?.[0]?.value || 0)
      item.trialSessions = Number(row.metricValues?.[1]?.value || 0)
      item.trialPageviews = Number(row.metricValues?.[2]?.value || 0)
    }
    for (const row of bookings) {
      const date = dateKey(row.createdAt)
      if (date >= startDate && date <= endDate) ensure(date).bookings += 1
    }
    for (const row of signups) {
      const date = dateKey(row.createdAt)
      if (date >= startDate && date <= endDate) ensure(date).members += 1
    }

    for (let cursor = new Date(startDate + 'T00:00:00Z'); cursor <= new Date(endDate + 'T00:00:00Z'); cursor.setUTCDate(cursor.getUTCDate() + 1)) {
      ensure(cursor.toISOString().slice(0, 10))
    }
    const daily = [...dailyMap.values()].sort((a, b) => a.date.localeCompare(b.date))
    const sum = (key: 'visitors' | 'sessions' | 'pageviews' | 'trialVisitors' | 'trialSessions' | 'trialPageviews' | 'bookings' | 'members') => daily.reduce((total, row) => total + row[key], 0)
    const monthlyMap = new Map<string, { month: string; visitors: number; sessions: number; pageviews: number; trialVisitors: number; trialSessions: number; trialPageviews: number; bookings: number; members: number }>()
    for (let cursor = new Date(startDate.slice(0,7) + '-01T00:00:00Z'); cursor <= new Date(endDate.slice(0,7) + '-01T00:00:00Z'); cursor.setUTCMonth(cursor.getUTCMonth() + 1)) {
      const month = cursor.toISOString().slice(0,7)
      monthlyMap.set(month, { month, visitors: 0, sessions: 0, pageviews: 0, trialVisitors: 0, trialSessions: 0, trialPageviews: 0, bookings: 0, members: 0 })
    }
    for (const row of siteMonthly) {
      const raw = row.dimensionValues?.[0]?.value || ''
      if (!/^\d{6}$/.test(raw)) continue
      const month = raw.slice(0,4) + '-' + raw.slice(4,6)
      const item = monthlyMap.get(month)!
      item.visitors = Number(row.metricValues?.[0]?.value || 0)
      item.sessions = Number(row.metricValues?.[1]?.value || 0)
      item.pageviews = Number(row.metricValues?.[2]?.value || 0)
    }
    for (const row of trialMonthly) {
      const raw = row.dimensionValues?.[0]?.value || ''
      if (!/^\d{6}$/.test(raw)) continue
      const month = raw.slice(0,4) + '-' + raw.slice(4,6)
      const item = monthlyMap.get(month)
      if (item) {
        item.trialVisitors = Number(row.metricValues?.[0]?.value || 0)
        item.trialSessions = Number(row.metricValues?.[1]?.value || 0)
        item.trialPageviews = Number(row.metricValues?.[2]?.value || 0)
      }
    }
    for (const row of bookings) {
      const month = dateKey(row.createdAt).slice(0,7)
      if (month >= startDate.slice(0,7) && month <= endDate.slice(0,7)) {
        const item = monthlyMap.get(month)
        if (item) item.bookings += 1
      }
    }
    for (const row of signups) {
      const month = dateKey(row.createdAt).slice(0,7)
      if (month >= startDate.slice(0,7) && month <= endDate.slice(0,7)) {
        const item = monthlyMap.get(month)
        if (item) item.members += 1
      }
    }
    const channelRows = channels.map(row => ({
      channel: row.dimensionValues?.[0]?.value || 'Unassigned',
      sessions: Number(row.metricValues?.[0]?.value || 0),
      visitors: Number(row.metricValues?.[1]?.value || 0),
    })).sort((a, b) => b.sessions - a.sessions)

    return NextResponse.json({
      propertyId: PROPERTY_ID,
      dateRange: { startDate, endDate },
      refreshedAt: new Date().toISOString(),
      totals: {
        visitors: Number(siteTotals[0]?.metricValues?.[0]?.value || 0),
        sessions: Number(siteTotals[0]?.metricValues?.[1]?.value || 0),
        pageviews: Number(siteTotals[0]?.metricValues?.[2]?.value || 0),
        trialVisitors: Number(trialTotals[0]?.metricValues?.[0]?.value || 0),
        trialSessions: Number(trialTotals[0]?.metricValues?.[1]?.value || 0),
        trialPageviews: Number(trialTotals[0]?.metricValues?.[2]?.value || 0),
        bookings: sum('bookings'), members: sum('members'),
      },
      channels: channelRows,
      monthly: [...monthlyMap.values()].sort((a, b) => a.month.localeCompare(b.month)),
      daily,
      notes: [
        'Website and trial-page visitors are GA4 active users, with consent and ad-blocker limitations.',
        'Trial bookings are counted on the date the booking record was created, not the future appointment date.',
        'New members are counted on the membership signup creation date.',
        'GA4 standard reporting can lag by 24–48 hours. Google channel groups are based on GA4 session attribution.',
      ],
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not load the growth overview.'
    return NextResponse.json({ error: message }, { status: message.includes('credentials are not configured') ? 503 : 502 })
  }
}
