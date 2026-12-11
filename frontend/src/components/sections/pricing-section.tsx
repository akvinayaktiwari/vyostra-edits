import { Check, CircleCheck, X } from 'lucide-react'
import { SUPPORT_EMAIL } from '../../content/site-content'
import type { TileColor } from '../../content/site-content'
import { useCheckout } from '../../hooks/use-checkout'
import { LAUNCH_LADDER, ladderRowStatus, savingsPercent, tierProgress, usd } from '../../lib/pricing'
import type { LifetimeOffer } from '../../types/pricing'
import { BrandTile, CenteredHeading, Reveal } from '../ui/primitives'

const INCLUDED: readonly string[] = [
  'The Vyostra Edits MCP for Claude Code, Claude Desktop and Codex (ChatGPT)',
  'All 31 skills and 35 ready styles: captions, 51 video effects, stat charts, maps, countdowns and more',
  'Raw clip in, finished short out: cuts, motion graphics, sound effects, typography',
  'Words behind your head, captions on every word',
  'Sound effects on every beat, music ducked under your voice',
  'Unlimited shorts, made on your computer',
  'Mac and Windows',
  'Every update, for good',
]

function Price({ amount, unit, light = false }: { amount: number; unit: string; light?: boolean }): JSX.Element {
  return <p className="flex items-start"><span className={`mt-2 text-[18px] ${light ? 'text-white/70' : 'text-ink/70'}`}>$</span><span className="text-[56px] font-medium leading-none tracking-[-0.05em]">{amount}</span><span className={`self-end pb-1 text-[14px] ${light ? 'text-white/60' : 'text-muted'}`}>/{unit}</span></p>
}

interface PlanProps { plan: 'monthly' | 'yearly'; name: string; chip: string; chipColor: TileColor; billed: string; amount: number; unit: string; note: string; lastLine: string }

function PlanCard(p: PlanProps): JSX.Element {
  const { openCheckout } = useCheckout()
  return (
    <div className="flex flex-col rounded-[24px] bg-white p-6 shadow-[0_0_0_1px_rgba(15,15,15,0.08),0_1px_2px_rgba(15,15,15,0.04)]">
      <div className="flex items-start justify-between"><h3 className="text-[21px]">{p.name}</h3><span className="flex items-center gap-1.5 rounded-full bg-white py-1 pl-1 pr-2.5 text-[12px] shadow-[0_0_0_1px_rgba(15,15,15,0.1)]"><BrandTile color={p.chipColor} size={20} />{p.chip}</span></div>
      <p className="mt-1 text-[14px] text-muted">{p.billed}</p>
      <div className="mt-8"><Price amount={p.amount} unit={p.unit} /></div>
      <p className="mt-2 text-[14px] text-muted">{p.note}</p>
      <ul className="mt-6 flex-1 space-y-3 border-t border-line pt-6 text-[14px]">
        <li className="flex items-center gap-2.5"><Check className="h-4 w-4" />The Vyostra Edits MCP</li>
        <li className="flex items-center gap-2.5"><Check className="h-4 w-4" />Updates while you pay</li>
        <li className="flex items-center gap-2.5 text-muted"><X className="h-4 w-4 text-soft" />{p.lastLine}</li>
      </ul>
      <button onClick={() => openCheckout(p.plan)} className="btn-light mt-10 w-full">Start {p.name.toLowerCase()}</button>
    </div>
  )
}

function TierMeter({ offer, light = false }: { offer: LifetimeOffer; light?: boolean }): JSX.Element {
  if (offer.slotsLeft === null || offer.tierCapacity === null) return <></>
  return (
    <div className={`rounded-[14px] p-4 ${light ? 'bg-white/[0.04] ring-1 ring-white/10' : 'bg-paper ring-1 ring-line'}`}>
      <p className="text-[14px] font-medium">{offer.soldInTier} of {offer.tierCapacity} taken · {offer.slotsLeft} slots left</p>
      <div className={`mt-3 h-1.5 rounded-full ${light ? 'bg-white/10' : 'bg-ink/5'}`}><div className="h-full rounded-full bg-gradient-to-r from-brand to-brand-light" style={{ width: `${Math.max(tierProgress(offer), 2)}%` }} /></div>
      {offer.nextPrice ? <p className={`mt-3 text-[13px] ${light ? 'text-white/50' : 'text-muted'}`}>When these fill, the price goes to {usd(offer.nextPrice)}.</p> : null}
    </div>
  )
}

function LifetimeCard(): JSX.Element {
  const { pricing, openCheckout } = useCheckout()
  const o = pricing.lifetime
  return (
    <div className="relative flex flex-col rounded-[24px] bg-[radial-gradient(120%_80%_at_50%_0%,#2a1d4d_0%,#0c0b12_60%)] p-7 text-white shadow-[0_40px_80px_-30px_rgba(124,58,237,0.6)] md:-mt-5">
      <span className="absolute -top-4 left-6 flex items-center gap-1.5 rounded-full bg-gradient-to-r from-brand to-brand-light py-1 pl-1 pr-3 text-[13px] font-medium"><BrandTile color="violet" size={24} />Best deal{o.slotsLeft !== null ? ` · ${o.slotsLeft} slots left` : ''}</span>
      <span className="absolute -right-5 -top-9 flex animate-price-float"><BrandTile color="pink" size={44} tilt={-10} /><BrandTile color="orange" size={40} tilt={12} className="-ml-3" /></span>
      <div className="flex items-start justify-between"><h3 className="text-[21px]">Lifetime</h3><span className="rounded-full bg-emerald-400/10 px-2.5 py-1 text-[12px] text-emerald-300 ring-1 ring-emerald-400/30">Save {usd(pricing.monthly * 12 - o.price)} in year one</span></div>
      <p className="mt-1 text-[14px] text-white/60">Pay once, keep it for good</p>
      <div className="mt-8 flex items-end gap-3"><s className="pb-2 text-[18px] text-white/40">{usd(o.fullPrice)}</s><Price amount={o.price} unit="once" light /></div>
      <p className="mb-5 mt-3 text-[14px] font-medium">Same as one month. Yours forever.</p>
      <TierMeter offer={o} light />
      <ul className="mt-6 flex-1 space-y-3 border-t border-white/10 pt-6 text-[14px]">
        {['Everything in Vyostra Edits', 'The full engine download', 'Every update, for good', 'No renewals, ever'].map((f) => <li key={f} className="flex items-center gap-2.5"><CircleCheck className="h-[18px] w-[18px] fill-brand text-night" />{f}</li>)}
      </ul>
      <button onClick={() => openCheckout('lifetime')} className="btn mt-8 h-[50px] w-full bg-white text-[16px] text-ink">Claim Lifetime for {usd(o.price)}</button>
      <p className="mt-4 text-center text-[13px] text-white/50">Launch price. It goes up as spots sell.</p>
    </div>
  )
}

function LifetimePanel(): JSX.Element {
  const { pricing, openCheckout } = useCheckout()
  const o = pricing.lifetime
  return (
    <Reveal className="relative mx-auto mt-24 max-w-[900px]">
      <div className="pointer-events-none absolute -top-14 left-0 right-0 flex justify-around"><BrandTile color="orange" size={70} tilt={-8} className="animate-tile-float" /><BrandTile color="pink" size={80} tilt={6} className="animate-tile-float [animation-delay:-2s]" /><BrandTile color="green" size={70} tilt={-4} className="animate-tile-float [animation-delay:-4s]" /></div>
      <div className="tray grid gap-2 md:grid-cols-2">
        <div className="rounded-[22px] bg-white p-7">
          <span className="rounded-full bg-brand-soft px-2.5 py-1 text-[12px] font-semibold tracking-wide text-brand">LAUNCH PRICE</span>
          <h3 className="mt-4 text-[24px] tracking-[-0.02em]">Vyostra Edits Lifetime</h3>
          <p className="mt-1 text-[15px] text-muted">Pay once, keep it for good</p>
          <div className="mt-8 flex items-end gap-3"><s className="pb-2 text-[22px] text-soft">{usd(o.fullPrice)}</s><Price amount={o.price} unit="once" /></div>
          <div className="mt-6"><TierMeter offer={o} /></div>
          <button onClick={() => openCheckout('lifetime')} className="btn-dark mt-6 w-full">Claim Lifetime for {usd(o.price)}</button>
          <p className="mt-4 text-center text-[14px]"><a href="/docs/" className="hover:underline">Already bought? Download</a></p>
          <p className="mt-1 text-center text-[14px] text-muted">Need help? Email <a href={`mailto:${SUPPORT_EMAIL}`} className="underline">{SUPPORT_EMAIL}</a></p>
        </div>
        <div className="p-6">
          <p className="text-[15px] text-muted">Launch prices go up as spots sell:</p>
          <ol className="mt-4 space-y-1">
            {LAUNCH_LADDER.map((step) => { const s = ladderRowStatus(step, o); return (
              <li key={step.price} className={`flex items-center gap-4 rounded-[12px] px-3.5 py-3 text-[15px] ${s.live ? 'bg-white shadow-[0_0_0_1.5px_#7c3aed]' : ''}`}><b className="w-10 font-medium">{usd(step.price)}</b><span className={s.live ? '' : 'text-muted'}>{step.label}</span><span className={`ml-auto text-[12px] ${s.live ? 'font-medium text-brand' : 'text-muted'}`}>{s.left}</span></li>
            ) })}
          </ol>
          <p className="mt-6 text-[15px] text-muted">What&apos;s included:</p>
          <ul className="mt-3 space-y-3 text-[15px]">{INCLUDED.map((f) => <li key={f} className="flex gap-2.5"><CircleCheck className="mt-0.5 h-[18px] w-[18px] shrink-0" strokeWidth={1.5} />{f}</li>)}</ul>
        </div>
      </div>
    </Reveal>
  )
}

export function PricingSection(): JSX.Element {
  const { pricing } = useCheckout()
  return (
    <section id="pricing" className="wrap sec">
      <CenteredHeading color="orange" eyebrow="Pricing" title={<>Pick a plan.<br />Lifetime is the deal.</>} lede="No AI credits to buy. Vyostra Edits runs inside the Claude Code, Claude Desktop or Codex (ChatGPT) you already have, and the video is made on your computer." />
      <Reveal className="mx-auto mt-14 grid max-w-[1000px] items-start gap-4 md:grid-cols-[1fr_1fr_1.15fr]">
        <PlanCard plan="monthly" name="Monthly" chip="Flexible" chipColor="pink" billed="Billed every month" amount={pricing.monthly} unit="month" note={`${usd(pricing.monthly * 12)} every year`} lastLine="Stops when you stop paying" />
        <PlanCard plan="yearly" name="Yearly" chip={`Save ${savingsPercent(pricing.monthly, pricing.yearly)}%`} chipColor="green" billed="Billed once a year" amount={pricing.yearly} unit="year" note={`${usd(pricing.yearly / 12, 2)} a month`} lastLine="Renews every year" />
        <LifetimeCard />
      </Reveal>
      <LifetimePanel />
      <p className="mt-8 text-center text-[13px] text-muted">Prices in US dollars. Payments are processed securely by Razorpay.</p>
    </section>
  )
}
