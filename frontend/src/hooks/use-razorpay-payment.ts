import { useState } from 'react'
import { loadRazorpay } from '../lib/razorpay-checkout'
import type { RazorpayFailure, RazorpaySuccess } from '../lib/razorpay-checkout'
import { startCheckout, verifyCheckout } from '../services/api'
import type { CheckoutSession, Currency, PlanId, VerifyResult } from '../types/pricing'

export type PaymentStage = 'idle' | 'starting' | 'paying' | 'verifying' | 'success' | 'failed'

export interface UseRazorpayPayment {
  stage: PaymentStage
  error: string | null
  result: VerifyResult | null
  pay: (plan: PlanId, currency: Currency, email: string) => Promise<void>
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

  function fail(message: string): void {
    setError(message)
    setStage('failed')
  }

  async function onPaid(session: CheckoutSession, response: RazorpaySuccess): Promise<void> {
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
      setStage('success')
    } catch (err) {
      console.error('[checkout] verify failed', err)
      fail('Payment went through but we could not confirm it. Email us with your payment ID and we will sort it out.')
    }
  }

  function openModal(session: CheckoutSession, email: string): void {
    if (!window.Razorpay) return fail('Checkout is unavailable right now. Try again in a moment.')
    const rzp = new window.Razorpay({
      key: session.keyId,
      name: 'Vyostra Edits',
      description: `${PLAN_LABEL[session.plan]} plan`,
      ...(session.kind === 'order'
        ? { order_id: session.orderId, amount: session.amountMinor, currency: session.currency }
        : { subscription_id: session.subscriptionId }),
      prefill: { email },
      theme: { color: '#7c3aed' },
      handler: (response) => void onPaid(session, response),
      modal: { ondismiss: () => setStage((s) => (s === 'paying' ? 'idle' : s)) },
    })
    rzp.on('payment.failed', (failure: RazorpayFailure) => {
      console.error('[checkout] payment failed', failure.error)
      const reason = failure.error?.description
      fail(reason ? `Payment failed: ${reason}. Nothing was charged.` : 'The payment did not go through. Nothing was charged.')
    })
    setStage('paying')
    rzp.open()
  }

  async function pay(plan: PlanId, currency: Currency, email: string): Promise<void> {
    setError(null)
    setStage('starting')
    try {
      const [res] = await Promise.all([startCheckout(plan, currency, email), loadRazorpay()])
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
