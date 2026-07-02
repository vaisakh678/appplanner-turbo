import type { StoreType } from './types'

/**
 * Detects which app store a URL points to.
 * Pure + side-effect free so it can back both input validation and mock selection.
 * Returns null when the URL is empty, malformed, or not a recognized store.
 */
export function detectStore(url: string): StoreType | null {
  const trimmed = url.trim()
  if (!trimmed) return null

  let host: string
  try {
    host = new URL(trimmed).hostname.toLowerCase()
  } catch {
    return null
  }

  if (host === 'apps.apple.com' || host === 'itunes.apple.com') {
    return 'app-store'
  }
  if (host === 'play.google.com') {
    return 'google-play'
  }
  return null
}

export const STORE_LABELS: Record<StoreType, string> = {
  'app-store': 'App Store',
  'google-play': 'Google Play',
}
