import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { DeviceRequest, Entitlement } from '../types/index.js'

const rows = new Map<string, DeviceRequest>()
const devices = {
  saveDevice: vi.fn(async (r: DeviceRequest) => void rows.set(r.userCode, { ...r })),
  getDevice: vi.fn(async (code: string) => rows.get(code) ?? null),
  decideDevice: vi.fn(async (code: string, status: 'approved' | 'denied', email: string, token: string | null) => {
    const r = rows.get(code)
    if (!r || r.status !== 'pending') return false
    rows.set(code, { ...r, status, email, pendingToken: token })
    return true
  }),
  deleteDevice: vi.fn(async (code: string) => void rows.delete(code)),
}
let session: { email: string } | null = { email: 'owner@x.com' }
let entitlement: Pick<Entitlement, 'active'> = { active: true }

vi.mock('../repositories/device-repository.js', () => devices)
vi.mock('./auth-service.js', () => ({ readSession: () => session }))
vi.mock('./entitlement-service.js', () => ({ getEntitlement: async () => entitlement }))
vi.mock('./access-service.js', () => ({ issueAccessToken: async () => 'vye_token123' }))
process.env.FRONTEND_URL = 'https://edits.vyostra.com'
const { startDevice, pollDevice, decideDevice, viewDevice, normaliseUserCode } = await import('./device-service.js')

describe('device approval', () => {
  beforeEach(() => {
    rows.clear()
    session = { email: 'owner@x.com' }
    entitlement = { active: true }
  })

  it('starts with a short code in the approve link and a separate secret for polling', async () => {
    const start = await startDevice()
    expect(start.userCode).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}$/)
    expect(start.approveUrl).toBe(`https://edits.vyostra.com/approve?code=${start.userCode}`)
    expect(start.code.startsWith(`${start.userCode}.`)).toBe(true)
    expect(await pollDevice(start.code)).toEqual({ status: 'pending' })
  })

  it('hands the token over once after an owner approves', async () => {
    const start = await startDevice()
    await decideDevice(start.userCode.toLowerCase(), true, 'cookie')
    expect(await pollDevice(start.code)).toEqual({ status: 'approved', token: 'vye_token123' })
    await expect(pollDevice(start.code)).rejects.toMatchObject({ code: 'GONE' })
  })

  it('refuses to poll with only the user code or a wrong secret', async () => {
    const start = await startDevice()
    await expect(pollDevice(start.userCode)).rejects.toMatchObject({ code: 'BAD_REQUEST' })
    await expect(pollDevice(`${start.userCode}.wrong`)).rejects.toMatchObject({ code: 'GONE' })
  })

  it('blocks approval by an account without a licence, and needs sign-in', async () => {
    const start = await startDevice()
    entitlement = { active: false }
    await expect(decideDevice(start.userCode, true, 'cookie')).rejects.toMatchObject({ code: 'FORBIDDEN' })
    session = null
    await expect(viewDevice(start.userCode, undefined)).rejects.toMatchObject({ code: 'UNAUTHENTICATED' })
  })

  it('a denied install reports 403 to the installer and cannot be re-decided', async () => {
    const start = await startDevice()
    await decideDevice(start.userCode, false, 'cookie')
    await expect(pollDevice(start.code)).rejects.toMatchObject({ code: 'FORBIDDEN' })
    await expect(decideDevice(start.userCode, true, 'cookie')).rejects.toMatchObject({ code: 'GONE' })
  })

  it('expires after ten minutes', async () => {
    const t0 = Date.parse('2026-12-10T12:00:00Z')
    const start = await startDevice(t0)
    await expect(pollDevice(start.code, t0 + 11 * 60_000)).rejects.toMatchObject({ code: 'GONE' })
    expect((await viewDevice(start.userCode, 'cookie', t0 + 11 * 60_000)).status).toBe('expired')
  })

  it('normalises typed codes', () => {
    expect(normaliseUserCode(' kq7m 4xhd ')).toBe('KQ7M-4XHD')
  })
})
