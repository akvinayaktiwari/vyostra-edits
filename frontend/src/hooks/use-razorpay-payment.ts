import { useRef, useState } from 'react'
import { rememberPurchase } from '../lib/purchase-memory'
import { loadRazorpay } from '../lib/razorpay-checkout'
import { trackPixel } from '../lib/meta-pixel'
import type { RazorpayFailure, RazorpaySuccess } from '../lib/razorpay-checkout'
import { startCheckout, verifyCheckout } from '../services/api'
import type { CheckoutSession, PlanId, VerifyResult } from '../types/pricing'

export type PaymentStage = 'idle' | 'starting' | 'paying' | 'verifying' | 'success' | 'failed'

export interface UseRazorpayPayment {
  stage: PaymentStage
  error: string | null
  result: VerifyResult | null
  pay: (plan: PlanId, email: string) => Promise<void>
  reset: () => void
}

const PLAN_LABEL: Record<PlanId, string> = { monthly: 'Monthly', yearly: 'Yearly', lifetime: 'Lifetime' }

function providerId(session: CheckoutSession): string {
  return session.kind === 'order' ? session.orderId : session.subscriptionId
}

export function useRazorpayPayment(): UseRazorpayPayment {
  const [stage, setStage] = useState<PaymentStage>('idle')
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<VerifyResult | null>(null)
  const paying = useRef(false)

  function fail(message: string): void {
    setError(message)
    setStage('failed')
  }

  async function onPaid(session: CheckoutSession, response: RazorpaySuccess): Promise<void> {
    paying.current = false
    setStage('verifying')
    try {
      const res = await verifyCheckout({
        kind: session.kind,
        providerId: providerId(session),
        paymentId: response.razorpay_payment_id,
        signature: response.razorpay_signature,
      })
      if (!res.success) return fail(`${res.error} Your payment is safe: email us and we will sort it out.`)
      setResult(res.data)
      rememberPurchase()
      const SUB_USD: Record<PlanId, number> = { monthly: 29, yearly: 99, lifetime: 29 }
      const value = session.kind === 'order' ? session.amountMinor / 100 : SUB_USD[session.plan]
      const currency = session.kind === 'order' ? session.currency : 'USD'
      trackPixel('Purchase', { value, currency, content_name: `Vyostra Edits ${session.plan}`, content_type: 'product' }, response.razorpay_payment_id)
      setStage('success')
    } catch (err) {
      console.error('[checkout] verify failed', err)
      fail('Payment went through but we could not confirm it. Email us with your payment ID and we will sort it out.')
    }
  }

  /** Closing Razorpay without paying keeps the form open with a clear, no-charge message and a retry. */
  function onDismiss(): void {
    if (!paying.current) return
    paying.current = false
    fail('Checkout was closed before paying, so nothing was charged. Want to try again?')
  }

  function openModal(session: CheckoutSession, email: string): void {
    if (!window.Razorpay) return fail('Checkout is unavailable right now. Try again in a moment.')
    const rzp = new window.Razorpay({
      key: session.keyId,
      name: 'Vyostra Edits',
      description: session.kind === 'order' ? `${PLAN_LABEL[session.plan]} ($${session.usd})` : `${PLAN_LABEL[session.plan]} plan`,
      ...(session.kind === 'order'
        ? { order_id: session.orderId, amount: session.amountMinor, currency: session.currency }
        : { subscription_id: session.subscriptionId }),
      prefill: { email },
      theme: { color: '#7c3aed' },
      handler: (response) => void onPaid(session, response),
      modal: { ondismiss: () => onDismiss() },
    })
    rzp.on('payment.failed', (failure: RazorpayFailure) => {
      paying.current = false
      console.error('[checkout] payment failed', failure.error)
      const reason = failure.error?.description
      fail(reason ? `Payment failed: ${reason}. Nothing was charged.` : 'The payment did not go through. Nothing was charged.')
    })
    paying.current = true
    setStage('paying')
    rzp.open()
  }

  async function pay(plan: PlanId, email: string): Promise<void> {
    setError(null)
    setStage('starting')
    try {
      const [res] = await Promise.all([startCheckout(plan, email), loadRazorpay()])
      if (!res.success) return fail(res.error)
      openModal(res.data, email)
    } catch (err) {
      console.error('[checkout] could not start', err)
      fail('We could not reach the payment service, so nothing was charged. Check your connection and try again.')
    }
  }

  function reset(): void {
    setStage('idle')
    setError(null)
    setResult(null)
  }

  return { stage, error, result, pay, reset }
}
