'use client'

import { useMemo, useState } from 'react'
import { Activity, RefreshCw, Globe2, MousePointerClick, CalendarCheck, Users, Search, Instagram, ArrowUpRight, ArrowDownRight, Minus, AlertTriangle } from 'lucide-react'

type Daily = {
  date: string; visitors: number; sessions: number; pageviews: number
  trialVisitors: number; trialSessions: number; trialPageviews: number
  bookings: number; members: number
}
type Channel = { channel: string; sessions: number; visitors: number }
type Payload = {
  dateRange: { startDate: string; endDate: string }
  refreshedAt: string
  totals: { visitors: number; sessions: number; pageviews: number; trialVisitors: number; trialSessions: number; trialPageviews: number; bookings: number; members: number }
  channels: Channel[]
  daily: Daily[]
  notes: string[]
}

function dateInSA(date: Date) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Johannesburg', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date)
}
function fmt(value: number) { return new Intl.NumberFormat('en-ZA').format(value) }
function startOfWindow() {
  const today = dateInSA(new Date())
  const first = new Date(Date.UTC(Number(today.slice(0,4)), Number(today.slice(5,7))-1-2, 1))
  return first.toISOString().slice(0,10)
}
function channelLabel(value: string) {
  const v = value.toLowerCase()
  if (v.includes('organic search')) return 'Google / organic search'
  if (v.includes('organic social')) return 'Social media / organic'
  if (v.includes('paid social')) return 'Social media / paid'
  if (v.includes('paid search')) return 'Google / paid search'
  if (v.includes('direct')) return 'Direct'
  if (v.includes('referral')) return 'Referral websites'
  if (v.includes('email')) return 'Email'
  return value
}
function trend(current: number, previous: number) {
  if (!previous) return { label: current ? 'New' : '0%', icon: current ? ArrowUpRight : Minus, tone: current ? 'up' : 'flat' }
  const value = ((current - previous) / previous) * 100
  return { label: (value > 0 ? '+' : '') + value.toFixed(0) + '%', icon: value > 0 ? ArrowUpRight : value < 0 ? ArrowDownRight : Minus, tone: value > 0 ? 'up' : value < 0 ? 'down' : 'flat' }
}

export function GrowthOverview() {
  const [data, setData] = useState<Payload | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [selectedMonth, setSelectedMonth] = useState('')

  async function refresh() {
    setLoading(true); setError('')
    try {
      const endDate = dateInSA(new Date())
      const response = await fetch('/api/operations/growth-overview', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ startDate: startOfWindow(), endDate }),
      })
      const body = await response.json()
      if (!response.ok) throw new Error(body.error || 'Could not refresh the growth report.')
      setData(body as Payload)
      setSelectedMonth(endDate.slice(0,7))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Growth report refresh failed.')
    } finally { setLoading(false) }
  }

  const months = useMemo(() => {
    if (!data) return []
    const grouped = new Map<string, { month: string; visitors: number; trialVisitors: number; bookings: number; members: number }>()
    for (const day of data.daily) {
      const month = day.date.slice(0,7)
      if (!grouped.has(month)) grouped.set(month, { month, visitors: 0, trialVisitors: 0, bookings: 0, members: 0 })
      const row = grouped.get(month)!
      row.visitors += day.visitors; row.trialVisitors += day.trialVisitors; row.bookings += day.bookings; row.members += day.members
    }
    return [...grouped.values()]
  }, [data])
  const selectedDays = data?.daily.filter(day => day.date.startsWith(selectedMonth)) || []
  const maxTraffic = Math.max(1, ...selectedDays.map(day => Math.max(day.visitors, day.trialVisitors)))
  const maxConversions = Math.max(1, ...selectedDays.map(day => Math.max(day.bookings, day.members)))
  const maxChannel = Math.max(1, ...(data?.channels || []).map(row => row.sessions))
  const total = data?.totals
  const cards = [
    { label: 'Website visitors', value: total?.visitors, detail: 'GA4 active users', icon: Globe2 },
    { label: 'Trial-page visitors', value: total?.trialVisitors, detail: '/free-trial active users', icon: MousePointerClick },
    { label: 'Trials booked', value: total?.bookings, detail: 'Counted on booking-created date', icon: CalendarCheck },
    { label: 'New members', value: total?.members, detail: 'Counted on signup-created date', icon: Users },
  ]

  return <section className="rounded-[26px] border border-[#DDE8EF] bg-white p-4 shadow-[0_10px_32px_rgba(16,42,67,.05)] sm:p-5">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <p className="text-[9px] font-black uppercase tracking-[.19em] text-[#008FC4]">01 / The complete customer journey</p>
        <h2 className="mt-1 text-xl font-black tracking-tight text-[#102A43] sm:text-2xl">From discovery to membership</h2>
        <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">One live view of where visitors come from, what they view, and how many book a trial or become members.</p>
      </div>
      <button type="button" onClick={refresh} disabled={loading} className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#102A43] px-4 py-2.5 text-[11px] font-extrabold text-white hover:bg-[#17496B] disabled:opacity-60">
        <RefreshCw size={13} className={loading ? 'animate-spin' : ''}/>{loading ? 'Refreshing…' : 'Refresh live data'}
      </button>
    </div>

    {error ? <div role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900"><AlertTriangle size={15} className="mt-0.5 shrink-0"/>{error}</div> : null}
    {!data ? <div className="mt-5 rounded-2xl border border-dashed border-[#C9DCE6] bg-[#F7FAFC] p-7 text-center">
      <Activity size={23} className="mx-auto text-[#00AEEF]"/>
      <p className="mt-2 text-sm font-bold text-[#17344C]">Load the live growth picture</p>
      <p className="mx-auto mt-1 max-w-lg text-xs leading-5 text-slate-500">Refresh retrieves the last three months of GA4 traffic and channel attribution, plus trial bookings and membership signups from the TENROUNDS database.</p>
    </div> : <>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400">
        <span>{data.dateRange.startDate} to {data.dateRange.endDate} · South African time</span>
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
          <p className="mt-1 text-[10px] text-slate-500">GA4 sessions by acquisition channel, across the selected period.</p>
          <div className="mt-4 space-y-3">
            {data.channels.map((row) => <div key={row.channel}>
              <div className="mb-1 flex items-center justify-between gap-2 text-[10px]"><span className="font-bold text-[#17344C]">{channelLabel(row.channel)}</span><span className="font-black tabular-nums text-[#102A43]">{fmt(row.sessions)} <span className="font-medium text-slate-400">sessions</span></span></div>
              <div className="h-2 overflow-hidden rounded-full bg-[#EDF2F6]"><div className="h-full rounded-full bg-[#00AEEF]" style={{width:`${row.sessions/maxChannel*100}%`}}/></div>
            </div>)}
            {!data.channels.length ? <p className="text-xs text-slate-500">No acquisition-channel rows were returned.</p> : null}
          </div>
          <p className="mt-3 border-t border-slate-100 pt-3 text-[9px] leading-4 text-slate-400">Google organic, paid search, organic social, paid social, direct and referral traffic are kept separate where GA4 can attribute the session.</p>
        </div>

        <div className="rounded-2xl border border-[#E5EDF2] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="text-sm font-black text-[#102A43]">Month-by-month momentum</h3><p className="text-[10px] text-slate-500">Current and previous months from the same live sources.</p></div></div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[450px] text-left text-[10px]">
              <thead><tr className="border-b border-slate-100 text-[9px] font-black uppercase tracking-wider text-slate-400"><th className="pb-2">Month</th><th className="pb-2 text-right">Visitors</th><th className="pb-2 text-right">Trial page</th><th className="pb-2 text-right">Bookings</th><th className="pb-2 text-right">Members</th></tr></thead>
              <tbody>{months.map(row=><tr key={row.month} onClick={()=>setSelectedMonth(row.month)} className={`cursor-pointer border-b border-slate-50 ${selectedMonth===row.month?'bg-[#F0FAFE]':''}`}>
                <td className="py-2.5 font-extrabold text-[#17344C]">{new Date(row.month+'-01T00:00:00').toLocaleDateString('en-ZA',{month:'short',year:'numeric'})}</td>
                <td className="py-2.5 text-right font-bold tabular-nums">{fmt(row.visitors)}</td><td className="py-2.5 text-right font-bold tabular-nums">{fmt(row.trialVisitors)}</td><td className="py-2.5 text-right font-bold tabular-nums">{fmt(row.bookings)}</td><td className="py-2.5 text-right font-bold tabular-nums">{fmt(row.members)}</td>
              </tr>)}</tbody>
            </table>
          </div>
          <p className="mt-2 text-[9px] text-slate-400">Select a month to inspect its daily trend below. The current month is month-to-date.</p>
        </div>
      </div>

      <div className="mt-3 rounded-2xl border border-[#CFE5EF] bg-[#F8FCFE] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div><p className="text-[9px] font-black uppercase tracking-wider text-[#008FC4]">Daily performance</p><h3 className="text-sm font-black text-[#102A43]">{new Date((selectedMonth || data.dateRange.endDate.slice(0,7))+'-01T00:00:00').toLocaleDateString('en-ZA',{month:'long',year:'numeric'})}</h3></div>
          <div className="flex flex-wrap gap-3 text-[9px] font-semibold text-slate-500"><span className="flex items-center gap-1"><i className="size-2 rounded-sm bg-[#9CB8C9]"/> Website visitors</span><span className="flex items-center gap-1"><i className="size-2 rounded-sm bg-[#00AEEF]"/> Trial-page visitors</span><span className="flex items-center gap-1"><i className="size-2 rounded-sm bg-[#102A43]"/> Trials booked</span><span className="flex items-center gap-1"><i className="size-2 rounded-sm bg-emerald-500"/> New members</span></div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4">
          <div><p className="mb-2 text-[9px] font-black uppercase tracking-wider text-slate-500">Traffic · daily visitors</p><div className="flex h-28 items-end gap-[3px]">
            {selectedDays.map(day=><div key={day.date} title={`${day.date}: ${day.visitors} website visitors, ${day.trialVisitors} trial visitors`} className="flex h-full min-w-0 flex-1 items-end justify-center gap-[1px]">
              <div className="w-1/2 rounded-t bg-[#9CB8C9]" style={{height:`${Math.max(day.visitors?2:0,day.visitors/maxTraffic*100)}%`}}/>
              <div className="w-1/2 rounded-t bg-[#00AEEF]" style={{height:`${Math.max(day.trialVisitors?2:0,day.trialVisitors/maxTraffic*100)}%`}}/>
            </div>)}
          </div></div>
          <div><p className="mb-2 text-[9px] font-black uppercase tracking-wider text-slate-500">Conversions · daily actions</p><div className="flex h-28 items-end gap-[3px]">
            {selectedDays.map(day=><div key={day.date} title={`${day.date}: ${day.bookings} trials booked, ${day.members} new members`} className="flex h-full min-w-0 flex-1 items-end justify-center gap-[1px]">
              <div className="w-1/2 rounded-t bg-[#102A43]" style={{height:`${Math.max(day.bookings?2:0,day.bookings/maxConversions*100)}%`}}/>
              <div className="w-1/2 rounded-t bg-emerald-500" style={{height:`${Math.max(day.members?2:0,day.members/maxConversions*100)}%`}}/>
            </div>)}
          </div></div>
        </div>
        <div className="mt-1 flex justify-between text-[8px] text-slate-400"><span>{selectedDays[0]?.date.slice(8)}</span><span>{selectedDays[Math.floor(selectedDays.length/2)]?.date.slice(8)}</span><span>{selectedDays[selectedDays.length-1]?.date.slice(8)}</span></div>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            ['Website visitors',selectedDays.reduce((n,d)=>n+d.visitors,0)],
            ['Trial-page visitors',selectedDays.reduce((n,d)=>n+d.trialVisitors,0)],
            ['Trials booked',selectedDays.reduce((n,d)=>n+d.bookings,0)],
            ['New members',selectedDays.reduce((n,d)=>n+d.members,0)],
          ].map(([label,value])=><div key={label} className="rounded-xl bg-white p-2.5"><p className="text-[9px] text-slate-500">{label}</p><p className="text-lg font-black tabular-nums text-[#102A43]">{fmt(Number(value))}</p></div>)}
        </div>
      </div>
      <div className="mt-3 rounded-xl bg-[#F4F8FA] p-3 text-[9px] leading-4 text-slate-500">{data.notes.join(' ')}</div>
    </>}
  </section>
}
