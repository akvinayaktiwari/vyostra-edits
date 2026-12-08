import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'
import { guessCurrency } from '../lib/pricing'
import { usePricing } from './use-pricing'
import type { Currency, PlanId, PricingSnapshot } from '../types/pricing'

interface CheckoutContextValue {
  pricing: PricingSnapshot
  currency: Currency
  setCurrency: (currency: Currency) => void
  openPlan: PlanId | null
  openCheckout: (plan: PlanId) => void
  closeCheckout: () => void
}

const CheckoutContext = createContext<CheckoutContextValue | null>(null)

export function CheckoutProvider({ children }: { children: ReactNode }): JSX.Element {
  const pricing = usePricing()
  const [currency, setCurrency] = useState<Currency>(guessCurrency)
  const [openPlan, setOpenPlan] = useState<PlanId | null>(null)

  const value: CheckoutContextValue = {
    pricing,
    currency,
    setCurrency,
    openPlan,
    openCheckout: setOpenPlan,
    closeCheckout: () => setOpenPlan(null),
  }
  return <CheckoutContext.Provider value={value}>{children}</CheckoutContext.Provider>
}

export function useCheckout(): CheckoutContextValue {
  const ctx = useContext(CheckoutContext)
  if (!ctx) throw new Error('useCheckout must be used inside <CheckoutProvider>')
  return ctx
}
