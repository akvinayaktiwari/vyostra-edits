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
