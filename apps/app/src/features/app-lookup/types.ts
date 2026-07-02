export type StoreType = 'app-store' | 'google-play'

export interface AppDetails {
  id: string
  store: StoreType
  name: string
  developer: string
  iconUrl: string
  /** 0–5 */
  rating: number
  ratingCount: number
  price: string
  category: string
  description: string
  screenshots: string[]
  size: string
  version: string
  /** ISO date string; may be "" when the store page doesn't expose it */
  releasedAt: string
  /** ISO date string */
  updatedAt: string
  ageRating: string
}

/**
 * The same app looked up across both stores, for side-by-side comparison.
 * A null entry means the app is not available on that store.
 */
export interface AppComparison {
  appStore: AppDetails | null
  googlePlay: AppDetails | null
}

export type FetchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; error: string }
  | { status: 'success'; data: AppComparison }
