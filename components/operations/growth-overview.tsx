'use client'

import { useState } from 'react'
import { Activity, RefreshCw, Globe2, MousePointerClick, CalendarCheck, Users, Search, AlertTriangle } from 'lucide-react'

type Trend = {
  bucket: string; visitors: number; pageviews: number; trialVisitors: number; trialPageviews: number
  bookings: number; members: number
}
type Channel = { channel: string; visitors: number; pageviews: number }
type Preset = 'week' | 'month' | '3months' | '6months' | '12months'
type Payload = {
  property: string
  dateRange: { startDate: string; endDate: string; preset: string; days: number; granularity: 'day' | 'week' | 'month' }
  refreshedAt: string
  totals: { visitors: number; pageviews: number; trialVisitors: number; trialPageviews: number; bookings: number; members: number }
  channels: Channel[]
  trend: Trend[]
  notes: string[]
}

const PRESETS: Array<{ id: Preset; label: string; days: number }> = [
  { id: 'week', label: 'Last week', days: 7 },
  { id: 'month', label: 'Last month', days: 30 },
  { id: '3months', label: '3 months', days: 90 },
  { id: '6months', label: '6 months', days: 180 },
  { id: '12months', label: '12 months', days: 365 },
]
function dateInSA(date: Date) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Johannesburg', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date)
}
function rangeFor(preset: Preset) {
  const endDate = dateInSA(new Date())
  const end = new Date(endDate + 'T12:00:00Z')
  end.setUTCDate(end.getUTCDate() - (PRESETS.find(item => item.id === preset)?.days || 7) + 1)
  return { startDate: end.toISOString().slice(0, 10), endDate }
}
function fmt(value: number) { return new Intl.NumberFormat('en-ZA').format(value) }
function labelFor(bucket: string, granularity: 'day' | 'week' | 'month') {
  const date = new Date(bucket + 'T12:00:00Z')
  if (granularity === 'month') return date.toLocaleDateString('en-ZA', { month: 'short', year: '2-digit', timeZone: 'UTC' })
  if (granularity === 'week') return date.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', timeZone: 'UTC' })
  return date.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', timeZone: 'UTC' })
}

export function GrowthOverview() {
  const [data, setData] = useState<Payload | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [preset, setPreset] = useState<Preset>('3months')

  async function refresh(nextPreset: Preset = preset) {
    setLoading(true); setError('')
    try {
      const range = rangeFor(nextPreset)
      const response = await fetch('/api/operations/growth-overview', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...range, preset: nextPreset }),
      })
      const body = await response.json()
      if (!response.ok) throw new Error(body.error || 'Could not refresh the growth report.')
      setData(body as Payload)
      setPreset(nextPreset)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Growth report refresh failed.')
    } finally { setLoading(false) }
  }

  const total = data?.totals
  const maxTraffic = Math.max(1, ...(data?.trend || []).map(row => Math.max(row.visitors, row.trialVisitors)))
  const maxConversions = Math.max(1, ...(data?.trend || []).map(row => Math.max(row.bookings, row.members)))
  const maxChannel = Math.max(1, ...(data?.channels || []).map(row => row.visitors))
  const cards = [
    { label: 'Website visitors', value: total?.visitors, detail: 'Vercel unique visitors · selected period', icon: Globe2 },
    { label: 'Trial-page visitors', value: total?.trialVisitors, detail: 'Visitors to /free-trial', icon: MousePointerClick },
    { label: 'Trials booked', value: total?.bookings, detail: 'Counted on booking-created date', icon: CalendarCheck },
    { label: 'New members', value: total?.members, detail: 'Counted on signup-created date', icon: Users },
  ]
  const trend = data?.trend || []

  return <section className="rounded-[26px] border border-[#DDE8EF] bg-white p-4 shadow-[0_10px_32px_rgba(16,42,67,.05)] sm:p-5">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <p className="text-[9px] font-black uppercase tracking-[.19em] text-[#008FC4]">01 / The complete customer journey</p>
        <h2 className="mt-1 text-xl font-black tracking-tight text-[#102A43] sm:text-2xl">From discovery to membership</h2>
        <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">See how discovery turns into trial-page visits, bookings and new memberships over time.</p>
      </div>
      <button type="button" onClick={() => refresh()} disabled={loading} className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#102A43] px-4 py-2.5 text-[11px] font-extrabold text-white hover:bg-[#17496B] disabled:opacity-60">
        <RefreshCw size={13} className={loading ? 'animate-spin' : ''}/>{loading ? 'Refreshing…' : 'Refresh live data'}
      </button>
    </div>

    <div className="mt-4 flex flex-wrap items-center gap-2" aria-label="Reporting period">
      {PRESETS.map(item => <button key={item.id} type="button" onClick={() => refresh(item.id)} disabled={loading} aria-pressed={preset === item.id} className={`rounded-full border px-3.5 py-2 text-[10px] font-extrabold transition ${preset === item.id ? 'border-[#102A43] bg-[#102A43] text-white' : 'border-[#DDE8EF] bg-white text-[#526779] hover:border-[#00AEEF] hover:text-[#0878EF]'} disabled:opacity-50`}>{item.label}</button>)}
    </div>

    {error ? <div role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900"><AlertTriangle size={15} className="mt-0.5 shrink-0"/>{error}</div> : null}
    {!data ? <div className="mt-5 rounded-2xl border border-dashed border-[#C9DCE6] bg-[#F7FAFC] p-7 text-center">
      <Activity size={23} className="mx-auto text-[#00AEEF]"/>
      <p className="mt-2 text-sm font-bold text-[#17344C]">Load the live growth picture</p>
      <p className="mx-auto mt-1 max-w-lg text-xs leading-5 text-slate-500">Choose a reporting period above to load website traffic, trial-page visitors, bookings and new memberships from their live sources.</p>
      <button type="button" onClick={() => refresh()} disabled={loading} className="mt-4 rounded-xl bg-[#102A43] px-4 py-2.5 text-[11px] font-extrabold text-white disabled:opacity-50">{loading ? 'Loading…' : 'Load last 3 months'}</button>
    </div> : <>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400">
        <span>{data.dateRange.startDate} to {data.dateRange.endDate} · {data.dateRange.granularity} trend · South African time</span>
        <span>Updated {new Date(data.refreshedAt).toLocaleString('en-ZA')}</span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 xl:grid-cols-4">
        {cards.map((card,index) => {
          const Icon = card.icon
          return <div key={card.label} className={`rounded-2xl border p-3.5 ${index===3?'border-emerald-100 bg-emerald-50/60':'border-[#E5EDF2] bg-[#F7FAFC]'}`}>
            <div className="flex items-center justify-between gap-2"><span className="text-[9px] font-black uppercase tracking-wider text-slate-500">{card.label}</span><Icon size={15} className={index===3?'text-emerald-600':'text-[#008FC4]'}/></div>
            <p className="mt-2 text-3xl font-black leading-none tracking-tight tabular-nums text-[#102A43]">{fmt(card.value || 0)}</p>
            <p className="mt-1 text-[9px] text-slate-500">{card.detail}</p>
          </div>
        })}
      </div>

      <div className="mt-4 grid gap-3 xl:grid-cols-[.82fr_1.18fr]">
        <div className="rounded-2xl border border-[#E5EDF2] p-4">
          <div className="flex items-center gap-2"><Search size={15} className="text-[#008FC4]"/><h3 className="text-sm font-black text-[#102A43]">Where visitors come from</h3></div>
          <p className="mt-1 text-[10px] text-slate-500">Referring websites over the selected period.</p>
          <div className="mt-4 space-y-3">
            {(data.channels || []).map(row => <div key={row.channel}>
              <div className="mb-1 flex items-center justify-between gap-2 text-[10px]"><span className="font-bold text-[#17344C]">{row.channel}</span><span className="font-black tabular-nums text-[#102A43]">{fmt(row.visitors)} <span className="font-medium text-slate-400">visitors</span></span></div>
              <div className="h-2 overflow-hidden rounded-full bg-[#EDF2F6]"><div className="h-full rounded-full bg-[#00AEEF]" style={{width:`${row.visitors/maxChannel*100}%`}}/></div>
              <p className="mt-0.5 text-[8px] text-slate-400">{fmt(row.pageviews)} page views</p>
            </div>)}
            {!data.channels.length ? <p className="text-xs text-slate-500">No referrer rows were returned for this period.</p> : null}
          </div>
          <p className="mt-3 border-t border-slate-100 pt-3 text-[9px] leading-4 text-slate-400">Google referrals are not the same as Google organic clicks. Organic clicks and impressions are measured separately in Search Console. Some direct visits have no referrer.</p>
        </div>

        <div className="rounded-2xl border border-[#E5EDF2] p-4">
          <div className="flex flex-wrap items-start justify-between gap-2"><div><h3 className="text-sm font-black text-[#102A43]">The growth trend</h3><p className="text-[10px] text-slate-500">Grouped into {data.dateRange.granularity === 'day' ? 'daily' : data.dateRange.granularity === 'week' ? 'weekly' : 'monthly'} buckets for a readable comparison.</p></div><span className="text-[9px] font-bold text-slate-400">{trend.length} periods</span></div>
          <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Change reporting period">
            {PRESETS.map(item => <button key={item.id} type="button" onClick={() => refresh(item.id)} disabled={loading} aria-pressed={preset === item.id} className={`rounded-full border px-2.5 py-1.5 text-[9px] font-extrabold transition ${preset === item.id ? 'border-[#102A43] bg-[#102A43] text-white' : 'border-[#DDE8EF] bg-white text-[#526779] hover:border-[#00AEEF] hover:text-[#0878EF]'} disabled:opacity-50`}>{item.label}</button>)}
          </div>
          <div className="mt-4 space-y-2">
            <div className="flex flex-wrap gap-3 text-[9px] font-semibold text-slate-500"><span className="flex items-center gap-1"><i className="size-2 rounded-sm bg-[#9CB8C9]"/> Website visitors</span><span className="flex items-center gap-1"><i className="size-2 rounded-sm bg-[#00AEEF]"/> Trial-page visitors</span></div>
            <div className="flex h-32 items-end gap-1 border-b border-slate-100 pb-1">
              {trend.map(row => <div key={row.bucket} title={`${labelFor(row.bucket,data.dateRange.granularity)}: ${row.visitors} website visitors · ${row.trialVisitors} trial-page visitors`} className="flex h-full min-w-0 flex-1 items-end justify-center gap-[2px]">
                <div className="w-1/2 rounded-t bg-[#9CB8C9]" style={{height:`${Math.max(row.visitors ? 2 : 0,row.visitors/maxTraffic*100)}%`}}/>
                <div className="w-1/2 rounded-t bg-[#00AEEF]" style={{height:`${Math.max(row.trialVisitors ? 2 : 0,row.trialVisitors/maxTraffic*100)}%`}}/>
              </div>)}
            </div>
          </div>
          <div className="mt-4 space-y-2">
            <div className="flex flex-wrap gap-3 text-[9px] font-semibold text-slate-500"><span className="flex items-center gap-1"><i className="size-2 rounded-sm bg-[#102A43]"/> Trials booked</span><span className="flex items-center gap-1"><i className="size-2 rounded-sm bg-emerald-500"/> New members</span></div>
            <div className="flex h-24 items-end gap-1 border-b border-slate-100 pb-1">
              {trend.map(row => <div key={row.bucket} title={`${labelFor(row.bucket,data.dateRange.granularity)}: ${row.bookings} bookings · ${row.members} new members`} className="flex h-full min-w-0 flex-1 items-end justify-center gap-[2px]">
                <div className="w-1/2 rounded-t bg-[#102A43]" style={{height:`${Math.max(row.bookings ? 2 : 0,row.bookings/maxConversions*100)}%`}}/>
                <div className="w-1/2 rounded-t bg-emerald-500" style={{height:`${Math.max(row.members ? 2 : 0,row.members/maxConversions*100)}%`}}/>
              </div>)}
            </div>
          </div>
          <div className="mt-2 grid gap-1 text-center text-[8px] font-semibold text-slate-400" style={{gridTemplateColumns:`repeat(${trend.length},minmax(0,1fr))`}}>{trend.map(row=><span key={row.bucket} className="min-w-0 truncate" title={labelFor(row.bucket,data.dateRange.granularity)}>{labelFor(row.bucket,data.dateRange.granularity)}</span>)}</div>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-[#E5EDF2] p-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div><h3 className="text-sm font-black text-[#102A43]">Performance by {data.dateRange.granularity === 'day' ? 'day' : data.dateRange.granularity === 'week' ? 'week' : 'month'}</h3><p className="mt-1 text-[10px] text-slate-500">A visual comparison across every reporting period. Hover over a bar to see its exact count.</p></div>
          <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">{trend.length} periods</span>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {[
            { key: 'visitors', label: 'Website visitors', color: '#9CB8C9', max: maxTraffic, value: (row: Trend) => row.visitors },
            { key: 'trialVisitors', label: 'Trial-page visitors', color: '#00AEEF', max: maxTraffic, value: (row: Trend) => row.trialVisitors },
            { key: 'bookings', label: 'Trials booked', color: '#102A43', max: maxConversions, value: (row: Trend) => row.bookings },
            { key: 'members', label: 'New members', color: '#10B981', max: maxConversions, value: (row: Trend) => row.members },
          ].map(metric => <div key={metric.key} className="rounded-xl bg-[#F7FAFC] p-3">
            <div className="mb-3 flex items-center justify-between gap-2"><span className="text-[10px] font-black text-[#17344C]">{metric.label}</span><span className="text-[9px] text-slate-400">Trend</span></div>
            <div className="flex h-24 items-end gap-[3px] border-b border-[#DDE8EF] pb-1">
              {trend.map(row => <div key={row.bucket} className="group relative flex h-full min-w-0 flex-1 items-end justify-center" title={`${labelFor(row.bucket,data.dateRange.granularity)} · ${metric.label}: ${fmt(metric.value(row))}`}>
                <div className="w-full max-w-7 rounded-t-sm transition-all" style={{height:`${Math.max(metric.value(row)>0?3:0,metric.value(row)/metric.max*100)}%`,backgroundColor:metric.color}}/>
              </div>)}
            </div>
            <div className="mt-2 grid gap-0.5 text-center text-[7px] font-semibold text-slate-400" style={{gridTemplateColumns:`repeat(${trend.length},minmax(0,1fr))`}}>
              {trend.map(row=><span key={row.bucket} className="min-w-0 truncate" title={labelFor(row.bucket,data.dateRange.granularity)}>{labelFor(row.bucket,data.dateRange.granularity)}</span>)}
            </div>
          </div>)}
        </div>
      </div>
      <div className="mt-3 rounded-xl bg-[#F4F8FA] p-3 text-[9px] leading-4 text-slate-500">{data.notes.join(' ')}</div>
    </>}
  </section>
}
