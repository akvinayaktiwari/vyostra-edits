import { GetObjectCommand, NoSuchKey } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { getS3Client } from '../lib/clients.js'
import { requireEnv } from '../lib/env.js'
import { AppError } from '../lib/errors.js'
import type { McpManifest, ReleaseManifest } from '../types/index.js'

// Releases live in a private S3 bucket (RELEASES_BUCKET):
//   latest.json / latest-mcp.json  -> { version, tag, edition, published, files: [{ name, size, key }] }
//   <key>                          -> the installers themselves, served only through short-lived signed URLs

function bucket(): string {
  return requireEnv('RELEASES_BUCKET')
}

function isManifest(value: unknown): value is ReleaseManifest {
  if (typeof value !== 'object' || value === null) return false
  const m = value as Partial<ReleaseManifest>
  return typeof m.version === 'string' && Array.isArray(m.files)
}

/** The published manifest, or null when nothing has been released yet. */
export async function readManifest(objectKey: string): Promise<ReleaseManifest | null> {
  try {
    const res = await getS3Client().send(new GetObjectCommand({ Bucket: bucket(), Key: objectKey }))
    const parsed: unknown = JSON.parse((await res.Body?.transformToString('utf8')) ?? 'null')
    if (!isManifest(parsed)) throw new AppError('PROVIDER_ERROR', 'The release manifest is malformed.')
    return parsed
  } catch (error) {
    if (error instanceof NoSuchKey) return null
    throw error
  }
}

/** A signed, short-lived link to one installer. */
export async function signedDownloadUrl(objectKey: string, ttlSeconds: number, fileName: string): Promise<string> {
  const command = new GetObjectCommand({
    Bucket: bucket(),
    Key: objectKey,
    ResponseContentDisposition: `attachment; filename="${fileName.replace(/"/g, '')}"`,
  })
  return getSignedUrl(getS3Client(), command, { expiresIn: ttlSeconds })
}

function isMcpManifest(value: unknown): value is McpManifest {
  if (typeof value !== 'object' || value === null) return false
  const m = value as Partial<McpManifest>
  return typeof m.version === 'string' && typeof m.server?.key === 'string' && typeof m.content?.key === 'string' && Array.isArray(m.bundles)
}

/** The subscriber MCP manifest, or null when it has not been published yet. */
export async function readMcpManifest(objectKey: string): Promise<McpManifest | null> {
  try {
    const res = await getS3Client().send(new GetObjectCommand({ Bucket: bucket(), Key: objectKey }))
    const parsed: unknown = JSON.parse((await res.Body?.transformToString('utf8')) ?? 'null')
    if (!isMcpManifest(parsed)) throw new AppError('PROVIDER_ERROR', 'The MCP manifest is malformed.')
    return parsed
  } catch (error) {
    if (error instanceof NoSuchKey) return null
    throw error
  }
}
