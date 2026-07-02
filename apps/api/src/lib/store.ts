import { z } from 'zod'

export type StoreType = 'app-store' | 'google-play'

/** Same host rules as the frontend's parseStoreUrl.ts — keep in sync. */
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

export const appDetailsSchema = z.object({
  id: z.string(),
  store: z.enum(['app-store', 'google-play']),
  name: z.string(),
  developer: z.string(),
  iconUrl: z.string(),
  rating: z.number().min(0).max(5),
  ratingCount: z.number(),
  price: z.string(),
  category: z.string(),
  description: z.string(),
  screenshots: z.array(z.string()),
  size: z.string(),
  version: z.string(),
  releasedAt: z.string(),
  updatedAt: z.string(),
  ageRating: z.string(),
})

export const appComparisonSchema = z.object({
  appStore: appDetailsSchema.nullable(),
  googlePlay: appDetailsSchema.nullable(),
})

export type AppDetails = z.infer<typeof appDetailsSchema>
export type AppComparison = z.infer<typeof appComparisonSchema>
