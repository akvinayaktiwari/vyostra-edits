import { useEffect, useState } from 'react'
import { FALLBACK_PRICING } from '../lib/pricing'
import { fetchPricing } from '../services/api'
import type { PricingSnapshot } from '../types/pricing'

export function usePricing(): PricingSnapshot {
  const [pricing, setPricing] = useState<PricingSnapshot>(FALLBACK_PRICING)

  useEffect(() => {
    let cancelled = false
    fetchPricing()
      .then((res) => {
        if (!cancelled && res.success) setPricing(res.data)
        if (!res.success) console.warn('[pricing] using fallback prices:', res.error)
      })
      .catch((error: unknown) => console.warn('[pricing] API unreachable, using fallback prices', error))
    return () => {
      cancelled = true
    }
  }, [])

  return pricing
}
