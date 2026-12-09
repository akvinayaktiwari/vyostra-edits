import { useEffect, useState } from 'react'
import { countdownLabel } from '../lib/pricing'
import type { LaunchWindow } from '../types/pricing'

/** Ticking "Offer ends in" label for the launch window, or null when there is no live deadline. */
export function useCountdown(launch: LaunchWindow): string | null {
  const endsAtMs = launch.active && launch.endsAt ? Date.parse(launch.endsAt) : Number.NaN
  const [now, setNow] = useState<number>(() => Date.now())
  useEffect(() => {
    if (Number.isNaN(endsAtMs)) return undefined
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [endsAtMs])
  return Number.isNaN(endsAtMs) ? null : countdownLabel(endsAtMs, now)
}
