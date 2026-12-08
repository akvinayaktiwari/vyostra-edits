// checkout.js is loaded lazily on first checkout, and once per session.

export interface RazorpaySuccess {
  razorpay_payment_id: string
  razorpay_signature: string
  razorpay_order_id?: string
  razorpay_subscription_id?: string
}

export interface RazorpayFailure {
  error?: { code?: string; description?: string; step?: string; metadata?: { payment_id?: string } }
}

export interface RazorpayOptions {
  key: string
  name: string
  description: string
  order_id?: string
  subscription_id?: string
  amount?: number
  currency?: string
  prefill?: { email?: string }
  theme?: { color?: string }
  handler: (response: RazorpaySuccess) => void
  modal?: { ondismiss?: () => void }
}

export interface RazorpayInstance {
  open: () => void
  on: (event: 'payment.failed', handler: (failure: RazorpayFailure) => void) => void
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance
  }
}

const SCRIPT_SRC = 'https://checkout.razorpay.com/v1/checkout.js'
let loadPromise: Promise<void> | null = null

export function loadRazorpay(): Promise<void> {
  if (window.Razorpay) return Promise.resolve()
  if (loadPromise) return loadPromise
  loadPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT_SRC
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => {
      loadPromise = null
      reject(new Error('Failed to load Razorpay checkout'))
    }
    document.head.appendChild(script)
  })
  return loadPromise
}
