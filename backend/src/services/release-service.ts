import { DOWNLOAD_URL_TTL_S, RELEASE_MANIFESTS } from '../lib/device-config.js'
import { requireEnv } from '../lib/env.js'
import { AppError } from '../lib/errors.js'
import * as releaseRepository from '../repositories/release-repository.js'
import { identify } from './access-service.js'
import type { Credentials } from './access-service.js'
import { getEntitlement } from './entitlement-service.js'
import type { Entitlement, PublicRelease, ReleaseManifest } from '../types/index.js'

export type Edition = keyof typeof RELEASE_MANIFESTS

export function parseEdition(raw: string | undefined): Edition {
  return raw === 'desktop' ? 'desktop' : 'mcp'
}

function fileUrl(name: string): string {
  return `${requireEnv('FRONTEND_URL').replace(/\/$/, '')}/api/download/file/${encodeURIComponent(name)}`
}

/** The latest release, public like Orion's latest.json. Its links lead to the gated download route. */
export async function latestRelease(edition: Edition): Promise<PublicRelease | null> {
  const manifest = await releaseRepository.readManifest(RELEASE_MANIFESTS[edition])
  if (!manifest) return null
  const files = manifest.files.map((f) => ({ name: f.name, size: f.size, url: fileUrl(f.name) }))
  return { version: manifest.version, tag: manifest.tag, edition: manifest.edition, published: manifest.published, files }
}

/** Pure: the engine zip is a Lifetime benefit. Monthly and Yearly get the Vyostra MCP instead. */
export function canDownloadEngine(entitlement: Entitlement): boolean {
  return entitlement.lifetime
}

async function findFile(name: string): Promise<ReleaseManifest['files'][number] | null> {
  const manifests = await Promise.all(Object.values(RELEASE_MANIFESTS).map((key) => releaseRepository.readManifest(key)))
  return manifests.flatMap((m) => m?.files ?? []).find((f) => f.name === name) ?? null
}

/** Owners only: a short-lived signed link to the installer. Mirrors Orion's 401 "Sign in to download". */
export async function downloadLink(fileName: string, credentials: Credentials): Promise<string> {
  const email = await identify(credentials)
  if (!email) throw new AppError('UNAUTHENTICATED', 'Sign in to download Vyostra Edits.')
  const entitlement = await getEntitlement(email)
  if (!canDownloadEngine(entitlement)) throw new AppError('FORBIDDEN', 'The Vyostra Edits engine download is included with Lifetime.')
  const file = await findFile(fileName)
  if (!file) throw new AppError('NOT_FOUND', 'No such download.')
  return releaseRepository.signedDownloadUrl(file.key, DOWNLOAD_URL_TTL_S, file.name)
}
