// Device approval: how an installer or the MCP app on someone's computer gets a token,
// approved in the browser by a signed-in owner. Same shape as Orion's /download/device flow.

/** How long a started approval stays open (the installer waits this long). */
export const DEVICE_TTL_MS = 10 * 60 * 1000
/** Seconds the client should wait between polls. */
export const DEVICE_POLL_INTERVAL_S = 3
/** The short code shown to the person, e.g. KQ7M-4XHD. No 0/O or 1/I. */
export const USER_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const APPROVE_PATH = '/approve'
/** Prefix on every access token, so a leaked token is easy to recognise in logs and scanners. */
export const ACCESS_TOKEN_PREFIX = 'vye_'
/** Signed download links from S3 stay valid this long. */
export const DOWNLOAD_URL_TTL_S = 5 * 60
export const RELEASE_MANIFESTS = { desktop: 'latest.json', mcp: 'latest-mcp.json' } as const
/** The subscriber MCP's manifest in the releases bucket. */
export const MCP_MANIFEST = 'latest-mcp-server.json'
