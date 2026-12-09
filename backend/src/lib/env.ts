/** Reads a required env var lazily, so a route that doesn't need it never fails on it. */
export function requireEnv(name: string): string {
  const value = process.env[name]
  if (!value) {
    throw new Error(`Missing required environment variable ${name}. Set it in backend/.env.`)
  }
  return value
}

export function subscriptionPlanEnvName(plan: 'monthly' | 'yearly'): string {
  return `RAZORPAY_PLAN_${plan.toUpperCase()}`
}

/** Reads an optional env var: empty or unset means "not configured". */
export function optionalEnv(name: string): string | null {
  const value = process.env[name]
  return value && value.trim() !== '' ? value.trim() : null
}
