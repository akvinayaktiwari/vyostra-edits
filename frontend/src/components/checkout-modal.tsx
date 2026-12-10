import { useState } from 'react'
import type { FormEvent } from 'react'
import { CheckCircle2, Copy, Loader2, X } from 'lucide-react'
import { SUPPORT_EMAIL } from '../content/site-content'
import { useCheckout } from '../hooks/use-checkout'
import { useSession } from '../hooks/use-session'
import { useRazorpayPayment } from '../hooks/use-razorpay-payment'
import type { UseRazorpayPayment } from '../hooks/use-razorpay-payment'
import { inr, usd } from '../lib/pricing'
import type { PlanId } from '../types/pricing'

const PLAN_NAME: Record<PlanId, string> = { monthly: 'Monthly', yearly: 'Yearly', lifetime: 'Lifetime' }

function SuccessView({ payment }: { payment: UseRazorpayPayment }): JSX.Element {
  const [copied, setCopied] = useState(false)
  const key = payment.result?.licenseKey ?? ''
  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(key)
      setCopied(true)
    } catch (error) {
      console.warn('[checkout] clipboard unavailable', error)
    }
  }
  return (
    <div className="text-center">
      <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
      <h2 className="mt-4 text-2xl font-semibold">You&apos;re in!</h2>
      <p className="mt-2 text-sm text-muted">Paid with {payment.result?.email}. Your purchase is linked to this Vyostra account. Here is your licence key for your records.</p>
      <button onClick={() => void copy()} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-brand bg-brand-soft px-4 py-3 font-mono text-lg font-semibold text-brand transition-colors hover:bg-brand/15">
        {key} <Copy className="h-4 w-4" />
      </button>
      <p className="mt-1 h-4 text-xs text-emerald-600">{copied ? 'Copied' : ''}</p>
      <a href="/download" className="btn-dark mt-4 w-full">Download Vyostra Edits</a>
      <a href="/account" className="mt-3 block text-sm text-muted underline underline-offset-4 hover:text-ink">See it on your Account page</a>
    </div>
  )
}

function PriceLine({ plan }: { plan: PlanId }): JSX.Element {
  const { pricing } = useCheckout()
  if (plan !== 'lifetime') {
    const amount = plan === 'monthly' ? pricing.monthly : pricing.yearly
    return <p className="mt-2 text-4xl font-medium tracking-tight">{usd(amount)}<span className="text-base font-normal text-muted">/{plan === 'monthly' ? 'month' : 'year'}</span></p>
  }
  const offer = pricing.lifetime
  return (
    <div className="mt-2">
      <p className="text-5xl font-medium tracking-tight">{usd(offer.price)} <s className="text-xl font-normal text-muted">{usd(offer.fullPrice)}</s></p>
      <p className="text-sm text-muted">One payment, yours forever{offer.slotsLeft !== null ? ` · ${offer.slotsLeft} slots left at this price` : ''}</p>
    </div>
  )
}

function PaymentNote({ plan }: { plan: PlanId }): JSX.Element {
  const { pricing } = useCheckout()
  if (plan === 'lifetime' && pricing.region.lifetimeCurrency === 'INR') {
    return <p className="mt-3 text-xs text-muted">You pay {inr(pricing.lifetime.priceInr)} in rupees · UPI, RuPay, cards, netbanking. Secure checkout by Razorpay.</p>
  }
  return <p className="mt-3 text-xs text-muted">Secure checkout by Razorpay · cards, UPI, wallets.</p>
}

function CheckoutForm({ plan, payment }: { plan: PlanId; payment: UseRazorpayPayment }): JSX.Element {
  const signedInEmail = useSession().me.user?.email ?? null
  const [typedEmail, setEmail] = useState('')
  const email = signedInEmail ?? typedEmail
  const busy = payment.stage === 'starting' || payment.stage === 'paying' || payment.stage === 'verifying'
  function submit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    void payment.pay(plan, email)
  }
  return (
    <form onSubmit={submit} className="text-center">
      <img src="/logo-mark.png" alt="" className="mx-auto h-10 w-10" />
      <h2 className="mt-3 text-2xl font-semibold">Vyostra Edits {PLAN_NAME[plan]}</h2>
      <PriceLine plan={plan} />
      <label className="mt-6 block text-left text-sm font-medium">Email for your licence
        <input type="email" required value={email} readOnly={signedInEmail !== null} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="mt-1.5 w-full rounded-xl border border-line px-4 py-3 outline-none focus:border-brand read-only:bg-paper read-only:text-muted" />
      </label>
      {signedInEmail ? <p className="mt-1.5 text-left text-xs text-muted">Linked to your Vyostra account. Your licence will show on your Account page.</p> : null}
      {payment.error ? <p className="mt-3 rounded-xl bg-rose-50 px-4 py-3 text-left text-sm text-rose-700">{payment.error}</p> : null}
      <button type="submit" disabled={busy} className="btn-dark mt-5 w-full disabled:opacity-60">
        {busy ? <><Loader2 className="h-4 w-4 animate-spin" /> {payment.stage === 'verifying' ? 'Confirming payment…' : 'Opening checkout…'}</> : payment.stage === 'failed' ? 'Try again' : 'Continue to payment'}
      </button>
      <PaymentNote plan={plan} />
      <p className="mt-1 text-xs text-muted">Questions? {SUPPORT_EMAIL}</p>
    </form>
  )
}

function ModalBody({ plan, onClose }: { plan: PlanId; onClose: () => void }): JSX.Element {
  const payment = useRazorpayPayment()
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="relative w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute right-4 top-4 rounded-full p-1.5 text-muted hover:bg-paper" aria-label="Close"><X className="h-5 w-5" /></button>
        {payment.stage === 'success' ? <SuccessView payment={payment} /> : <CheckoutForm plan={plan} payment={payment} />}
      </div>
    </div>
  )
}

/** Keyed by plan, so payment state starts fresh every time a plan is opened. */
export function CheckoutModal(): JSX.Element | null {
  const { openPlan, closeCheckout } = useCheckout()
  if (!openPlan) return null
  return <ModalBody key={openPlan} plan={openPlan} onClose={closeCheckout} />
}
