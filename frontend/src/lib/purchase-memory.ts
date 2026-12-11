// Remembers on this device that the visitor already bought, so launch offers stop showing.
const PURCHASED_KEY = 'vyostra-edits-purchased'
const OFFER_SEEN_KEY = 'vyostra-edits-offer-seen'

function read(storage: Storage, key: string): boolean {
  try {
    return storage.getItem(key) === '1'
  } catch (error) {
    console.warn('[purchase-memory] storage unavailable', error)
    return false
  }
}

function write(storage: Storage, key: string): void {
  try {
    storage.setItem(key, '1')
  } catch (error) {
    console.warn('[purchase-memory] storage unavailable', error)
  }
}

export const hasPurchased = (): boolean => read(window.localStorage, PURCHASED_KEY)
export const rememberPurchase = (): void => write(window.localStorage, PURCHASED_KEY)
export const hasSeenOffer = (): boolean => read(window.sessionStorage, OFFER_SEEN_KEY)
export const rememberOfferSeen = (): void => write(window.sessionStorage, OFFER_SEEN_KEY)

const TRACKED_TRANSACTIONS_KEY = 'vyostra-edits-tracked-transactions'

function trackedTransactions(): string[] {
  try {
    const raw = window.localStorage.getItem(TRACKED_TRANSACTIONS_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : []
  } catch (error) {
    console.warn('[purchase-memory] could not read tracked transactions', error)
    return []
  }
}

/** True the first time a transaction id is seen on this device; false on every repeat, so purchase reports once. */
export function claimTransaction(id: string): boolean {
  const seen = trackedTransactions()
  if (seen.includes(id)) return false
  try {
    window.localStorage.setItem(TRACKED_TRANSACTIONS_KEY, JSON.stringify([...seen, id].slice(-20)))
  } catch (error) {
    console.warn('[purchase-memory] could not store tracked transaction', error)
  }
  return true
}
