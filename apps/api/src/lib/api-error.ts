import type { ContentfulStatusCode } from 'hono/utils/http-status'

export class APIError extends Error {
  readonly status: ContentfulStatusCode

  constructor(status: ContentfulStatusCode, message: string) {
    super(message)
    this.name = 'APIError'
    this.status = status
  }
}

export const BadRequest = (message: string) => new APIError(400, message)
export const NotFound = (message: string) => new APIError(404, message)
export const UpstreamError = (message: string) => new APIError(502, message)
