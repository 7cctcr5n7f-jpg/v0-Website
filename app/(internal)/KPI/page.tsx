import type { Metadata } from 'next'
import Link from 'next/link'
import { isOperationsAuthed } from '@/lib/operations-auth'
import { OperationsLogin } from '@/components/operations/operations-login'
import { GrowthOverview } from '@/components/operations/growth-overview'
import { SearchConsoleDetails } from '@/components/operations/search-console-details'

export const metadata: Metadata = {
  title: 'TENROUNDS | Growth & KPI Cockpit',
  robots: { index: false, follow: false },
}
export const dynamic = 'force-dynamic'

export default async function KpiPage() {
  if (!(await isOperationsAuthed())) return <OperationsLogin />

  return <main className="min-h-screen w-full min-w-0 overflow-x-hidden bg-[#EEF3F7] px-4 py-4 text-[#102A43] sm:px-6 lg:px-8">
    <div className="mx-auto flex w-full max-w-[1500px] flex-col gap-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#102A43] text-sm font-black text-white">10<span className="text-[#00AEEF]">.</span></div>
          <div className="leading-tight"><p className="text-[10px] font-black uppercase tracking-[.2em] text-[#008FC4]">TENROUNDS</p><p className="text-xs font-bold text-slate-500">OWNER COCKPIT / GROWTH</p></div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-[#DDE6ED] bg-white px-3 py-2 text-[10px] font-bold text-slate-500 sm:flex"><span className="size-1.5 rounded-full bg-emerald-500"/> Live data · manual refresh</span>
          <Link href="/operations" className="rounded-xl bg-[#102A43] px-3.5 py-2.5 text-[11px] font-extrabold text-white transition hover:bg-[#17496B]">Operations</Link>
        </div>
      </header>

      <nav className="grid grid-cols-2 gap-2 rounded-xl border border-[#DDE6ED] bg-white p-1.5 shadow-sm">
        <Link href="/KPI" className="flex items-center gap-3 rounded-lg bg-[#0878EF] px-4 py-3 text-white"><span className="text-lg">▥</span><span><strong className="block text-sm font-black">Growth & KPI</strong><small className="text-[10px] text-white/80">Traffic, acquisition & conversions</small></span></Link>
        <Link href="/growth-studio" className="flex items-center gap-3 rounded-lg px-4 py-3 text-[#102A43] transition hover:bg-[#EEF6FC]"><span className="text-lg text-[#0878EF]">↗</span><span><strong className="block text-sm font-black">Growth Studio</strong><small className="text-[10px] text-slate-500">Strategy, campaigns, content & growth</small></span></Link>
      </nav>

      <section className="relative overflow-hidden rounded-[26px] bg-[radial-gradient(circle_at_80%_5%,rgba(0,174,239,.25),transparent_28%),linear-gradient(115deg,#081B2D,#102A43_60%,#17496B)] p-5 text-white shadow-[0_18px_50px_rgba(16,42,67,.15)] sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-28 size-72 rounded-full border-[38px] border-white/[.045]"/>
        <p className="relative text-[9px] font-black uppercase tracking-[.2em] text-[#FFE36E]">The numbers that grow the gym</p>
        <h1 className="relative mt-2 max-w-3xl text-3xl font-black leading-[1.02] tracking-[-.05em] sm:text-4xl">From Google search to <span className="text-[#00B5EF]">your next member.</span></h1>
        <p className="relative mt-3 max-w-2xl text-xs leading-5 text-slate-300">See where people discover TENROUNDS, how many visit the website and free-trial page, how many book, and how many become members. Each metric is tied to its source.</p>
      </section>

      <GrowthOverview />
      <SearchConsoleDetails />

      <footer className="flex flex-wrap items-center justify-between gap-2 pb-2 text-[9px] text-slate-400">
        <span>TENROUNDS Growth Cockpit · Owner view</span>
        <span>GA4: website and channel traffic · Search Console: Google search clicks · TENROUNDS database: bookings and memberships</span>
      </footer>
    </div>
  </main>
}
