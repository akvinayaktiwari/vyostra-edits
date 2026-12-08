import { Check } from 'lucide-react'
import { useCheckout } from '../../hooks/use-checkout'
import { LAUNCH_LADDER, formatPrice, savingsPercent, tierProgress } from '../../lib/pricing'
import type { Currency, PlanId } from '../../types/pricing'
import { SectionHeading } from '../ui/primitives'

const LIFETIME_INCLUDES: readonly string[] = [
  'The MCP for Claude Code, Claude Desktop and Codex',
  'All 9 skills, plus every new one',
  'Raw clip in, finished short out',
  'Words behind your head and auto captions',
  'SFX, music and auto-ducking',
  'Unlimited shorts, made on your computer',
  'Mac and Windows',
  'Every future update',
]

function CurrencyToggle(): JSX.Element {
  const { currency, setCurrency } = useCheckout()
  const options: readonly Currency[] = ['USD', 'INR']
  return (
    <div className="mx-auto mt-8 flex w-fit gap-1 rounded-full border border-line bg-white p-1">
      {options.map((c) => (
        <button key={c} onClick={() => setCurrency(c)} className={`rounded-full px-4 py-1.5 text-sm font-medium ${currency === c ? 'bg-ink text-white' : 'text-muted'}`}>
          {c === 'USD' ? '$ USD' : '₹ INR'}
        </button>
      ))}
    </div>
  )
}

interface PlanCardProps {
  plan: Exclude<PlanId, 'lifetime'>
  name: string
  amount: number
  period: string
  note: string
  badge?: string
}

function PlanCard({ plan, name, amount, period, note, badge }: PlanCardProps): JSX.Element {
  const { currency, openCheckout } = useCheckout()
  const renews = plan === 'monthly' ? 'every month' : 'every year'
  return (
    <div className="card flex flex-col p-7">
      <div className="flex items-center justify-between"><h3 className="text-xl font-semibold">{name}</h3>{badge ? <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-600">{badge}</span> : null}</div>
      <p className="mt-1 text-sm text-muted">Billed {renews}</p>
      <p className="mt-6"><span className="font-display text-5xl font-bold">{formatPrice(amount, currency)}</span><span className="text-muted">/{period}</span></p>
      <p className="mt-1 text-sm text-muted">{note}</p>
      <ul className="mt-6 flex-1 space-y-2.5 border-t border-line pt-6 text-sm">
        {['Everything in Vyostra Edits', 'Updates while you pay', `Renews ${renews}, cancel anytime`].map((f) => <li key={f} className="flex gap-2"><Check className="h-4 w-4 text-brand" />{f}</li>)}
      </ul>
      <button onClick={() => openCheckout(plan)} className="btn-light mt-8 w-full">Start {name.toLowerCase()}</button>
    </div>
  )
}

function LifetimeCard(): JSX.Element {
  const { pricing, currency, openCheckout } = useCheckout()
  const offer = pricing.lifetime
  const saved = pricing.monthly[currency] * 12 - offer.price[currency]
  return (
    <div className="relative flex flex-col rounded-3xl bg-night p-7 text-white shadow-2xl ring-2 ring-brand md:-my-4">
      <span className="absolute -top-3 left-7 rounded-full bg-brand px-3 py-1 text-xs font-semibold">Best deal · launch price</span>
      <h3 className="text-xl font-semibold">Lifetime</h3>
      <p className="mt-1 text-sm text-white/60">Pay once, keep it for good</p>
      <p className="mt-6 flex items-baseline gap-2"><span className="font-display text-5xl font-bold">{formatPrice(offer.price[currency], currency)}</span><s className="text-white/40">{formatPrice(offer.fullPrice[currency], currency)}</s></p>
      <p className="mt-1 text-sm text-emerald-400">Save {formatPrice(saved, currency)} in year one</p>
      {offer.slotsLeft !== null ? (
        <div className="mt-5 rounded-2xl bg-white/5 p-4">
          <p className="text-sm"><b>{offer.slotsLeft} slots left</b> at {formatPrice(offer.price[currency], currency)}</p>
          <div className="mt-2 h-1.5 rounded-full bg-white/10"><div className="h-full rounded-full bg-brand-bright" style={{ width: `${tierProgress(offer)}%` }} /></div>
          {offer.nextPrice ? <p className="mt-2 text-xs text-white/50">Then {formatPrice(offer.nextPrice[currency], currency)}</p> : null}
        </div>
      ) : null}
      <ul className="mt-6 flex-1 space-y-2.5 text-sm">{['Everything, forever', 'Every update, for good', 'No renewals'].map((f) => <li key={f} className="flex gap-2"><Check className="h-4 w-4 text-brand-bright" />{f}</li>)}</ul>
      <button onClick={() => openCheckout('lifetime')} className="btn-brand mt-8 w-full">Claim Lifetime for {formatPrice(offer.price[currency], currency)}</button>
    </div>
  )
}

function LaunchLadder(): JSX.Element {
  const { pricing, currency } = useCheckout()
  return (
    <div className="card mt-10 grid gap-8 p-7 md:grid-cols-2">
      <div>
        <h3 className="text-lg font-semibold">Launch price ladder</h3>
        <p className="mt-1 text-sm text-muted">The Lifetime price goes up as each batch sells out.</p>
        <ol className="mt-5 space-y-2">
          {LAUNCH_LADDER.map((step) => {
            const live = step.price[currency] === pricing.lifetime.price[currency]
            return <li key={step.label + step.price.USD} className={`flex justify-between rounded-xl px-4 py-2.5 text-sm ${live ? 'bg-brand text-white' : 'bg-paper'}`}><span>{step.label}{live ? ' · live now' : ''}</span><b>{formatPrice(step.price[currency], currency)}</b></li>
          })}
        </ol>
      </div>
      <div>
        <h3 className="text-lg font-semibold">What&apos;s included in Lifetime</h3>
        <ul className="mt-5 space-y-2.5 text-sm">{LIFETIME_INCLUDES.map((f) => <li key={f} className="flex gap-2"><Check className="h-4 w-4 shrink-0 text-brand" />{f}</li>)}</ul>
      </div>
    </div>
  )
}

export function PricingSection(): JSX.Element {
  const { pricing, currency } = useCheckout()
  return (
    <section id="pricing" className="section">
      <SectionHeading eyebrow="Pricing" title={<>Pick a plan.<br />Lifetime is the deal.</>} lede="No AI credits to buy. Videos render on your own computer, so you can make as many as you want." />
      <CurrencyToggle />
      <div className="mt-12 grid items-stretch gap-5 md:grid-cols-3">
        <PlanCard plan="monthly" name="Monthly" amount={pricing.monthly[currency]} period="month" note={`${formatPrice(pricing.monthly[currency] * 12, currency)} every year`} />
        <PlanCard plan="yearly" name="Yearly" amount={pricing.yearly[currency]} period="year" note={`${formatPrice(pricing.yearly[currency] / 12, currency)} a month`} badge={`Save ${savingsPercent(pricing.monthly, pricing.yearly, currency)}%`} />
        <LifetimeCard />
      </div>
      <LaunchLadder />
      <p className="mt-6 text-center text-xs text-muted">Payments are processed securely by Razorpay: cards, UPI, net banking and wallets.</p>
    </section>
  )
}
