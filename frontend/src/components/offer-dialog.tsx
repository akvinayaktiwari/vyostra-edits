import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { useCheckout } from '../hooks/use-checkout'
import { useCountdown } from '../hooks/use-countdown'
import { useSession } from '../hooks/use-session'
import { usd } from '../lib/pricing'
import { hasPurchased, hasSeenOffer, rememberOfferSeen } from '../lib/purchase-memory'
import { trackEvent } from '../lib/analytics'

const OPEN_AFTER_MS = 3000

/** Opens once per session: 3 s after load, or sooner when the pointer leaves through the top of the window. */
function useOfferTrigger(enabled: boolean): [boolean, () => void] {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!enabled || hasPurchased() || hasSeenOffer()) return undefined
    const show = (): void => {
      rememberOfferSeen()
      trackEvent('offer_dialog_view')
      setOpen(true)
    }
    const timer = window.setTimeout(show, Math.max(0, OPEN_AFTER_MS - performance.now()))
    const onLeave = (event: MouseEvent): void => {
      if (event.relatedTarget === null && event.clientY <= 0) show()
    }
    document.addEventListener('mouseout', onLeave)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('mouseout', onLeave)
    }
  }, [enabled])
  return [open, () => setOpen(false)]
}

export function OfferDialog(): JSX.Element | null {
  const { pricing, openPlan, openCheckout } = useCheckout()
  const countdown = useCountdown(pricing.launch)
  const { me, loading } = useSession()
  const [open, close] = useOfferTrigger(countdown !== null && !loading && !me.lifetime)
  if (!open || openPlan !== null || countdown === null) return null
  const offer = pricing.lifetime
  const claim = (): void => {
    close()
    trackEvent('offer_dialog_accept')
    openCheckout('lifetime')
  }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" onClick={close} role="dialog" aria-modal="true" aria-labelledby="offer-title">
      <div className="relative w-full max-w-sm rounded-3xl bg-white p-7 text-center shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <button onClick={close} className="absolute right-4 top-4 rounded-full p-1.5 text-muted hover:bg-paper" aria-label="Close"><X className="h-5 w-5" /></button>
        <span className="rounded-full bg-brand-soft px-3 py-1 text-[12px] font-semibold tracking-[0.1em] text-brand">LAUNCH PRICE</span>
        <h2 id="offer-title" className="mt-4 text-[26px] font-medium leading-tight tracking-[-0.02em]">Lifetime for {usd(offer.price)}, not {usd(offer.fullPrice)}</h2>
        <p className="mt-2 text-[15px] text-muted">One payment, every update, yours forever{offer.slotsLeft !== null ? `. ${offer.slotsLeft} spots left at this price.` : '.'}</p>
        <p className="mt-5 rounded-2xl bg-paper px-4 py-3 font-mono text-[18px] tabular-nums">Offer ends in {countdown}</p>
        <button onClick={claim} className="btn-dark mt-5 w-full">Claim Lifetime for {usd(offer.price)} →</button>
        <button onClick={close} className="mt-3 text-[13px] text-muted underline underline-offset-4 hover:text-ink">No thanks</button>
      </div>
    </div>
  )
}
