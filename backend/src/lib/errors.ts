export type AppErrorCode =
  | 'BAD_REQUEST'
  | 'UNAUTHENTICATED'
  | 'INVALID_SIGNATURE'
  | 'NOT_FOUND'
  | 'PROVIDER_ERROR'
  | 'CONFIG_ERROR'

const STATUS_BY_CODE: Record<AppErrorCode, 400 | 401 | 404 | 500 | 502> = {
  BAD_REQUEST: 400,
  UNAUTHENTICATED: 401,
  INVALID_SIGNATURE: 401,
  NOT_FOUND: 404,
  PROVIDER_ERROR: 502,
  CONFIG_ERROR: 500,
}

/** A failure the API reports to the client with a stable `code`. */
export class AppError extends Error {
  readonly code: AppErrorCode
  readonly status: 400 | 401 | 404 | 500 | 502

  constructor(code: AppErrorCode, message: string) {
    super(message)
    this.name = 'AppError'
    this.code = code
    this.status = STATUS_BY_CODE[code]
  }
}
