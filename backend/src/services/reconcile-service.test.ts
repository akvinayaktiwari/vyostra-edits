import { beforeEach, describe, expect, it, vi } from 'vitest'

const purchases = {
  listPendingCheckouts: vi.fn(),
  listWatchedSubscriptions: vi.fn(),
  deletePendingCheckout: vi.fn(async () => undefined),
}
const razorpay = {
  findCapturedOrderPayment: vi.fn(),
  fetchSubscriptionLifecycle: vi.fn(),
  findSubscriptionPayment: vi.fn(),
}
const checkout = { fulfilPurchase: vi.fn(async () => ({})), endSubscription: vi.fn(async () => undefined), recordPeriodEnd: vi.fn(async () => undefined) }

vi.mock('../repositories/purchase-repository.js', () => purchases)
vi.mock('../repositories/razorpay-repository.js', () => razorpay)
vi.mock('./checkout-service.js', () => checkout)
const { reconcilePayments, ABANDON_AFTER_MS } = await import('./reconcile-service.js')

const NOW = Date.parse('2026-12-10T12:00:00Z')
const recent = new Date(NOW - 60_000).toISOString()
const stale = new Date(NOW - ABANDON_AFTER_MS - 60_000).toISOString()

describe('reconcilePayments', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    purchases.listWatchedSubscriptions.mockResolvedValue([])
  })

  it('confirms a paid order the browser never reported', async () => {
    purchases.listPendingCheckouts.mockResolvedValue([{ providerId: 'order_1', kind: 'order', createdAt: recent }])
    razorpay.findCapturedOrderPayment.mockResolvedValue('pay_1')
    expect(await reconcilePayments(NOW)).toMatchObject({ confirmed: 1, failed: 0 })
    expect(checkout.fulfilPurchase).toHaveBeenCalledWith('order_1', 'pay_1')
  })

  it('keeps waiting on a recent unpaid order and drops a stale one', async () => {
    purchases.listPendingCheckouts.mockResolvedValue([
      { providerId: 'order_new', kind: 'order', createdAt: recent },
      { providerId: 'order_old', kind: 'order', createdAt: stale },
    ])
    razorpay.findCapturedOrderPayment.mockResolvedValue(null)
    expect(await reconcilePayments(NOW)).toMatchObject({ confirmed: 0, abandoned: 1 })
    expect(purchases.deletePendingCheckout).toHaveBeenCalledTimes(1)
    expect(checkout.fulfilPurchase).not.toHaveBeenCalled()
  })

  it('confirms a charged subscription and ends one Razorpay reports as over', async () => {
    purchases.listPendingCheckouts.mockResolvedValue([{ providerId: 'sub_new', kind: 'subscription', createdAt: recent }])
    purchases.listWatchedSubscriptions.mockResolvedValue(['sub_old'])
    razorpay.fetchSubscriptionLifecycle.mockImplementation(async (id: string) => ({ lifecycle: id === 'sub_new' ? 'live' : 'ended', paidCount: 1, periodEnd: '2027-01-10T00:00:00.000Z' }))
    razorpay.findSubscriptionPayment.mockResolvedValue('pay_s')
    expect(await reconcilePayments(NOW)).toMatchObject({ confirmed: 1, ended: 1 })
    expect(checkout.fulfilPurchase).toHaveBeenCalledWith('sub_new', 'pay_s')
    expect(checkout.endSubscription).toHaveBeenCalledWith('sub_old')
    expect(checkout.recordPeriodEnd).toHaveBeenCalledWith('sub_new', '2027-01-10T00:00:00.000Z')
  })

  it('counts a Razorpay error as failed and carries on with the rest', async () => {
    purchases.listPendingCheckouts.mockResolvedValue([
      { providerId: 'order_err', kind: 'order', createdAt: recent },
      { providerId: 'order_ok', kind: 'order', createdAt: recent },
    ])
    razorpay.findCapturedOrderPayment.mockImplementation(async (id: string) => {
      if (id === 'order_err') throw new Error('rate limited')
      return 'pay_ok'
    })
    expect(await reconcilePayments(NOW)).toMatchObject({ confirmed: 1, failed: 1 })
  })
})
