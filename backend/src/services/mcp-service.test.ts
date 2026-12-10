import { describe, expect, it } from 'vitest'
import { canUseMcp } from './mcp-service.js'
import { canDownloadEngine } from './release-service.js'

const base = { email: 'a@b.c', lifetime: false, plan: null, active: false }

describe('plan access', () => {
  it('gives the MCP to every active plan and the engine zip to Lifetime only', () => {
    const monthly = { ...base, plan: { plan: 'monthly' as const, status: 'active' as const, periodEnd: null }, active: true }
    const lifetime = { ...base, lifetime: true, active: true }
    expect([canUseMcp(monthly), canDownloadEngine(monthly)]).toEqual([true, false])
    expect([canUseMcp(lifetime), canDownloadEngine(lifetime)]).toEqual([true, true])
    expect([canUseMcp(base), canDownloadEngine(base)]).toEqual([false, false])
  })
})
