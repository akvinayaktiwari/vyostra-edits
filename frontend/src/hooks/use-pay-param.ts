import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useCheckout } from './use-checkout'
import type { PlanId } from '../types/pricing'

function asPlan(value: string | null): PlanId | null {
  return value === 'lifetime' || value === 'monthly' || value === 'yearly' ? value : null
}

/** /?pay=<plan> (where /api/account/buy sends people after sign-in) opens checkout once, then drops the param. */
export function usePayParam(): void {
  const { openCheckout } = useCheckout()
  const location = useLocation()
  const navigate = useNavigate()
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const plan = asPlan(params.get('pay'))
    if (!plan) return
    params.delete('pay')
    const rest = params.toString()
    navigate({ pathname: location.pathname, search: rest ? `?${rest}` : '', hash: location.hash }, { replace: true })
    openCheckout(plan)
  }, [location, navigate, openCheckout])
}
