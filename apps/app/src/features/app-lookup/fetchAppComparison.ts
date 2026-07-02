import type { AppComparison } from './types'

/**
 * Looks the app up on both stores via the API, which uses OpenAI web search
 * to find and normalize the details (see apps/api/src/services/lookup-service.ts).
 */
export async function fetchAppComparison(url: string): Promise<AppComparison> {
  let res: Response
  try {
    res = await fetch('/api/v1/lookup', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ url }),
    })
  } catch {
    throw new Error(
      'Could not reach the API. Is the api dev server running? (pnpm dev)',
    )
  }

  if (!res.ok) {
    let message = `Lookup failed (${res.status})`
    try {
      const body = (await res.json()) as { error?: string }
      if (body.error) message = body.error
    } catch {
      // non-JSON error body — keep the status message
    }
    throw new Error(message)
  }

  return (await res.json()) as AppComparison
}
