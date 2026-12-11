import { useState } from 'react'
import { NoIndexMeta } from '../components/seo/no-index-meta'
import { Check, Copy, Loader2, LogOut } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { GoogleSignInButton } from '../components/ui/google-button'
import { useCheckout } from '../hooks/use-checkout'
import { SUPPORT_EMAIL } from '../content/site-content'
import { useSession } from '../hooks/use-session'
import { usd } from '../lib/pricing'
import type { ActivePlan, OwnedPurchase, SessionUser } from '../types/account'

const PLAN_NAME: Record<OwnedPurchase['plan'], string> = { monthly: 'Monthly', yearly: 'Yearly', lifetime: 'Lifetime' }

function LicenceRow({ purchase }: { purchase: OwnedPurchase }): JSX.Element {
  const [copied, setCopied] = useState(false)
  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(purchase.licenseKey)
      setCopied(true)
    } catch (error) {
      console.warn('[account] clipboard unavailable', error)
    }
  }
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-[0_0_0_1px_rgba(15,15,15,0.08)]">
      <div>
        <p className="font-medium">Vyostra Edits {PLAN_NAME[purchase.plan]}</p>
        <p className="text-[13px] text-muted">{purchase.paidAt ? `Bought ${new Date(purchase.paidAt).toLocaleDateString()}` : 'Payment pending'}</p>
      </div>
      <button onClick={() => void copy()} className="flex items-center gap-2 rounded-xl border border-dashed border-brand bg-brand-soft px-3 py-2 font-mono text-[14px] font-semibold text-brand transition-colors hover:bg-brand/15">
        {purchase.licenseKey} {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      </button>
    </li>
  )
}

function Profile({ user, onSignOut }: { user: SessionUser; onSignOut: () => void }): JSX.Element {
  return (
    <div className="flex items-center gap-4">
      {user.picture ? <img src={user.picture} alt="" referrerPolicy="no-referrer" className="h-14 w-14 rounded-full" /> : <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand text-xl text-white">{user.name.slice(0, 1)}</span>}
      <div className="min-w-0 flex-1">
        <p className="truncate text-[19px] font-medium">{user.name}</p>
        <p className="truncate text-[14px] text-muted">{user.email}</p>
      </div>
      <button onClick={onSignOut} className="btn-light gap-2"><LogOut className="h-4 w-4" /> Sign out</button>
    </div>
  )
}

const shortDate = (iso: string) => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })

/** Orion's plan note: "Renews on …" or "Cancelled. You can use the app until …". */
function PlanNote({ plan }: { plan: ActivePlan }): JSX.Element {
  const name = plan.plan === 'yearly' ? 'Yearly' : 'Monthly'
  const end = plan.periodEnd ? shortDate(plan.periodEnd) : null
  const note = plan.status === 'cancelled'
    ? `Cancelled. You can use the app until ${end ?? 'the end of the paid period'}.`
    : end ? `Renews on ${end}. Every update is included.` : 'Active. Every update is included.'
  return <p className="mt-6 rounded-2xl bg-brand-soft px-4 py-3 text-[14px]"><b>Vyostra Edits {name}</b> · {note}</p>
}

function Licences({ purchases }: { purchases: OwnedPurchase[] }): JSX.Element {
  const { pricing, openCheckout } = useCheckout()
  const paid = purchases.filter((p) => p.status === 'paid')
  if (paid.length === 0) {
    return (
      <div className="mt-8 rounded-2xl bg-white p-6 text-center shadow-[0_0_0_1px_rgba(15,15,15,0.08)]">
        <p className="font-medium">No licence on this Vyostra account yet</p>
        <p className="mt-1 text-[14px] text-muted">Bought with a different email? Sign in with that account, or email us.</p>
        <button onClick={() => openCheckout('lifetime')} className="btn-dark mt-5">Get Lifetime for {usd(pricing.lifetime.price)} →</button>
      </div>
    )
  }
  return (
    <>
      <ul className="mt-8 space-y-3">{paid.map((p) => <LicenceRow key={p.providerId} purchase={p} />)}</ul>
      <a href="/download" className="btn-dark mt-6">Install Vyostra Edits</a>
    </>
  )
}

function SignedOut({ available, error }: { available: boolean; error: string | null }): JSX.Element {
  return (
    <div className="mt-8 rounded-2xl bg-white p-6 text-center shadow-[0_0_0_1px_rgba(15,15,15,0.08)]">
      <p className="font-medium">Sign in to see your licence</p>
      <p className="mt-1 text-[14px] text-muted">Use your Vyostra account (Google) with the email you bought with.</p>
      {error ? <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-[14px] text-rose-700">{error}</p> : null}
      {available ? <GoogleSignInButton next="/account" className="mt-5" /> : <p className="mt-5 text-[14px] text-muted">Sign-in opens soon. Lost your licence key? Email {SUPPORT_EMAIL} with your payment ID.</p>}
    </div>
  )
}

export function AccountPage(): JSX.Element {
  const { me, loading, signOut } = useSession()
  const error = new URLSearchParams(useLocation().search).get('login_error')
  return (
    <main className="mx-auto max-w-2xl px-5 py-16 sm:py-20">
      <NoIndexMeta title="Your account" />
      <h1 className="text-[40px] font-medium tracking-[-0.03em]">Your account</h1>
      {loading ? <Loader2 className="mt-10 h-6 w-6 animate-spin text-muted" /> : null}
      {!loading && me.user ? <div className="mt-8"><Profile user={me.user} onSignOut={() => void signOut()} />{me.plan ? <PlanNote plan={me.plan} /> : null}<Licences purchases={me.purchases} /></div> : null}
      {!loading && !me.user ? <SignedOut available={me.signInAvailable} error={error} /> : null}
    </main>
  )
}
