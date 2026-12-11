import { useCallback, useEffect, useState } from 'react'
import { NoIndexMeta } from '../components/seo/no-index-meta'
import { CheckCircle2, Loader2, ShieldAlert, XCircle } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { GoogleSignInButton } from '../components/ui/google-button'
import { useCheckout } from '../hooks/use-checkout'
import { useSession } from '../hooks/use-session'
import { decideDevice, fetchDevice } from '../services/api'
import type { DeviceView } from '../types/account'

const CARD = 'mt-8 rounded-2xl bg-white p-6 text-center shadow-[0_0_0_1px_rgba(15,15,15,0.08)]'

function Outcome({ view }: { view: DeviceView }): JSX.Element {
  if (view.status === 'approved') {
    return <div className={CARD}><CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" /><p className="mt-3 font-medium">Approved</p><p className="mt-1 text-[14px] text-muted">Go back to your terminal or AI app. It carries on by itself.</p></div>
  }
  if (view.status === 'denied') {
    return <div className={CARD}><XCircle className="mx-auto h-10 w-10 text-rose-600" /><p className="mt-3 font-medium">Declined</p><p className="mt-1 text-[14px] text-muted">Nothing was installed. You can close this tab.</p></div>
  }
  return <div className={CARD}><p className="font-medium">This approval expired</p><p className="mt-1 text-[14px] text-muted">Run the installer again to get a new link.</p></div>
}

function NotOwner({ email, onSignOut }: { email: string; onSignOut: () => void }): JSX.Element {
  const { openCheckout } = useCheckout()
  return (
    <div className={CARD}>
      <ShieldAlert className="mx-auto h-10 w-10 text-amber-600" />
      <p className="mt-3 font-medium">{email} has no Vyostra Edits licence</p>
      <p className="mt-1 text-[14px] text-muted">Signed in with a different Google account than the one you bought with? Switch accounts.</p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <button onClick={() => openCheckout('lifetime')} className="btn-dark">Get Lifetime</button>
        <button onClick={onSignOut} className="btn-light">Use another account</button>
      </div>
    </div>
  )
}

function Decide({ view, onDecide, busy }: { view: DeviceView; onDecide: (approve: boolean) => void; busy: boolean }): JSX.Element {
  return (
    <div className={CARD}>
      <p className="text-[14px] text-muted">Check this code matches the one in your terminal or AI app:</p>
      <p className="mt-3 font-mono text-[34px] font-semibold tracking-[0.12em]">{view.userCode}</p>
      <p className="mt-3 text-[14px] text-muted">Approving lets that computer download and use Vyostra Edits as <b>{view.email}</b>.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button disabled={busy} onClick={() => onDecide(true)} className="btn-dark">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Approve</button>
        <button disabled={busy} onClick={() => onDecide(false)} className="btn-light">This wasn't me</button>
      </div>
    </div>
  )
}

interface DeviceState {
  view: DeviceView | null
  error: string | null
  busy: boolean
  decide: (approve: boolean) => Promise<void>
}

function useDevice(code: string | null, signedIn: boolean): DeviceState {
  const [view, setView] = useState<DeviceView | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (!code || !signedIn) return
    void fetchDevice(code).then((res) => (res.success ? setView(res.data) : setError(res.error)))
  }, [code, signedIn])
  const decide = useCallback(async (approve: boolean) => {
    if (!code) return
    setBusy(true)
    const res = await decideDevice(code, approve)
    setBusy(false)
    if (res.success) setView(res.data)
    else setError(res.error)
  }, [code])
  return { view, error, busy, decide }
}

export function ApprovePage(): JSX.Element {
  const { me, loading, signOut } = useSession()
  const code = new URLSearchParams(useLocation().search).get('code')
  const { view, error, busy, decide } = useDevice(code, Boolean(me.user))
  const next = `/approve?code=${encodeURIComponent(code ?? '')}`
  return (
    <main className="mx-auto max-w-xl px-5 py-16 sm:py-20">
      <NoIndexMeta title="Approve install" />
      <h1 className="text-[36px] font-medium tracking-[-0.03em]">Approve this install</h1>
      {!code ? <p className="mt-6 text-muted">This link has no code. Run the installer again.</p> : null}
      {code && loading ? <Loader2 className="mt-10 h-6 w-6 animate-spin text-muted" /> : null}
      {code && !loading && !me.user ? <div className={CARD}><p className="font-medium">Sign in with the account you bought Vyostra Edits with</p><GoogleSignInButton next={next} className="mt-5" /></div> : null}
      {error ? <p className="mt-6 rounded-xl bg-rose-50 px-4 py-3 text-[14px] text-rose-700">{error}</p> : null}
      {view && view.status !== 'pending' ? <Outcome view={view} /> : null}
      {view && view.status === 'pending' && !view.owner ? <NotOwner email={view.email} onSignOut={() => void signOut()} /> : null}
      {view && view.status === 'pending' && view.owner ? <Decide view={view} onDecide={(a) => void decide(a)} busy={busy} /> : null}
    </main>
  )
}
