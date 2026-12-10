import { DOWNLOAD_URL_TTL_S, MCP_MANIFEST } from '../lib/device-config.js'
import { AppError } from '../lib/errors.js'
import * as releaseRepository from '../repositories/release-repository.js'
import { identify } from './access-service.js'
import type { Credentials } from './access-service.js'
import { getEntitlement } from './entitlement-service.js'
import type { Entitlement, McpManifest, PublicMcpRelease } from '../types/index.js'

/** Pure: the MCP is for every active plan (Monthly, Yearly and Lifetime). */
export function canUseMcp(entitlement: Entitlement): boolean {
  return entitlement.active
}

async function requireSubscriber(credentials: Credentials): Promise<void> {
  const email = await identify(credentials)
  if (!email) throw new AppError('UNAUTHENTICATED', 'Sign in to use Vyostra Edits.')
  if (!canUseMcp(await getEntitlement(email))) throw new AppError('FORBIDDEN', 'Your Vyostra Edits plan is not active.')
}

async function manifest(): Promise<McpManifest> {
  const found = await releaseRepository.readMcpManifest(MCP_MANIFEST)
  if (!found) throw new AppError('NOT_FOUND', 'The Vyostra Edits MCP is on its way.')
  return found
}

/** Public: which MCP version is current (no file locations). */
export async function latestMcp(): Promise<PublicMcpRelease> {
  const m = await manifest()
  return { version: m.version, engineVersion: m.engineVersion, published: m.published, size: m.server.size }
}

export async function mcpServerLink(credentials: Credentials): Promise<string> {
  await requireSubscriber(credentials)
  const m = await manifest()
  return releaseRepository.signedDownloadUrl(m.server.key, DOWNLOAD_URL_TTL_S, 'vyostra-edits-mcp.cjs')
}

export async function mcpContentLink(credentials: Credentials): Promise<string> {
  await requireSubscriber(credentials)
  const m = await manifest()
  return releaseRepository.signedDownloadUrl(m.content.key, DOWNLOAD_URL_TTL_S, 'content.json')
}

export async function mcpBundleLink(name: string, credentials: Credentials): Promise<string> {
  await requireSubscriber(credentials)
  const bundle = (await manifest()).bundles.find((b) => b.name === name)
  if (!bundle) throw new AppError('NOT_FOUND', 'No such runnable folder.')
  return releaseRepository.signedDownloadUrl(bundle.key, DOWNLOAD_URL_TTL_S, `${bundle.name}.zip`)
}
