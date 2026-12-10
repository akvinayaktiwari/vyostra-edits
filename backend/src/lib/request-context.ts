/** Two-letter country CloudFront adds to origin requests (forwarded by the /api/* origin request policy). */
export const VIEWER_COUNTRY_HEADER = 'cloudfront-viewer-country'

/** The token from `Authorization: Bearer <token>`, or from `?t=<token>` (what installers append to a download URL). */
export function tokenFrom(authorization: string | undefined, queryToken: string | undefined): string | null {
  const bearer = authorization?.match(/^Bearer\s+(\S+)$/i)?.[1]
  return bearer ?? (queryToken && queryToken.trim() !== '' ? queryToken.trim() : null)
}
