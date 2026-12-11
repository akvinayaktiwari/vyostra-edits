import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'
import { usePricing } from './use-pricing'
import { trackPixel } from '../lib/meta-pixel'
import type { PlanId, PricingSnapshot } from '../types/pricing'

interface CheckoutContextValue {
  pricing: PricingSnapshot
  openPlan: PlanId | null
  openCheckout: (plan: PlanId) => void
  closeCheckout: () => void
}

const CheckoutContext = createContext<CheckoutContextValue | null>(null)

export function CheckoutProvider({ children }: { children: ReactNode }): JSX.Element {
  const pricing = usePricing()
  const [openPlan, setOpenPlan] = useState<PlanId | null>(null)
  const value: CheckoutContextValue = {
    pricing,
    openPlan,
    openCheckout: (plan: PlanId) => {
      const value = plan === 'monthly' ? pricing.monthly : plan === 'yearly' ? pricing.yearly : pricing.lifetime.price
      trackPixel('InitiateCheckout', { content_name: `Vyostra Edits ${plan}`, value, currency: 'USD' })
      setOpenPlan(plan)
    },
    closeCheckout: () => setOpenPlan(null),
  }
  return <CheckoutContext.Provider value={value}>{children}</CheckoutContext.Provider>
}

export function useCheckout(): CheckoutContextValue {
  const ctx = useContext(CheckoutContext)
  if (!ctx) throw new Error('useCheckout must be used inside <CheckoutProvider>')
  return ctx
}
