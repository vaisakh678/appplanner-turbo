import OpenAI from 'openai'
import { env } from '../config/env'
import { logger } from '../lib/logger'
import { BadRequest, NotFound, UpstreamError } from '../lib/api-error'
import {
  appComparisonSchema,
  detectStore,
  type AppComparison,
} from '../lib/store'

const client = new OpenAI({ apiKey: env.OPENAI_API_KEY })

// Strict structured-output schema mirroring the frontend AppComparison type.
// Each store entry is nullable to represent "not available on this store".
const APP_DETAILS_JSON_SCHEMA = {
  type: ['object', 'null'],
  additionalProperties: false,
  properties: {
    id: {
      type: 'string',
      description:
        'Store-native app id: Apple numeric id (e.g. "310633997") or Android package name (e.g. "com.whatsapp")',
    },
    store: { type: 'string', enum: ['app-store', 'google-play'] },
    name: { type: 'string' },
    developer: { type: 'string' },
    iconUrl: {
      type: 'string',
      description: 'Real icon image URL found on the store page, or "" if none',
    },
    rating: { type: 'number', description: 'Average rating, 0-5' },
    ratingCount: { type: 'number' },
    price: {
      type: 'string',
      description: 'e.g. "Free", "Free · In-App Purchases", "$4.99"',
    },
    category: { type: 'string' },
    description: {
      type: 'string',
      description: 'The store description, condensed to at most 4 short paragraphs / bullet lists',
    },
    screenshots: {
      type: 'array',
      items: { type: 'string' },
      description:
        'ONLY real screenshot image URLs actually found while browsing. Empty array if none were verifiable.',
    },
    size: { type: 'string', description: 'Download size, e.g. "84.2 MB", or "" if unknown' },
    version: { type: 'string' },
    releasedAt: {
      type: 'string',
      description:
        'Original release / launch date of the app on this store, ISO format YYYY-MM-DD if possible, "" if unknown',
    },
    updatedAt: { type: 'string', description: 'Last update date, ISO format YYYY-MM-DD if possible' },
    ageRating: { type: 'string', description: 'e.g. "4+", "12+", "Everyone", "Teen"' },
  },
  required: [
    'id',
    'store',
    'name',
    'developer',
    'iconUrl',
    'rating',
    'ratingCount',
    'price',
    'category',
    'description',
    'screenshots',
    'size',
    'version',
    'releasedAt',
    'updatedAt',
    'ageRating',
  ],
} as const

const COMPARISON_JSON_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    appStore: APP_DETAILS_JSON_SCHEMA,
    googlePlay: APP_DETAILS_JSON_SCHEMA,
  },
  required: ['appStore', 'googlePlay'],
} as const

const PROMPT_RULES = `You are an app-store research assistant.
Given a link to an app on the Apple App Store or Google Play, identify the app, then use web search to find the SAME app on BOTH stores and return its current details for each store.

Rules:
- Use web search to load the live store pages; take rating, ratingCount, price, version, size, updatedAt, ageRating and description from what you actually find.
- IMAGES: search results almost never expose real image URLs, so you are EXPECTED to return "" for iconUrl and [] for screenshots in most cases. Only include an image URL if you literally saw the complete URL in a result. NEVER construct, guess, or pattern-fill an image URL. Keep any URL under 300 characters.
- If the app genuinely does not exist on one of the stores, set that store's entry to null.
- The "store" field must be "app-store" for the Apple entry and "google-play" for the Google Play entry.
- Descriptions: condense to at most ~120 words per store, keeping bullet points where the store uses them.
- Keep the total response compact; no field should ever contain repetitive filler.`

async function runLookupCall(url: string): Promise<AppComparison> {
  const response = await client.responses.create({
    model: env.OPENAI_LOOKUP_MODEL,
    tools: [{ type: 'web_search' }],
    input: `${PROMPT_RULES}\n\nApp link: ${url}`,
    max_output_tokens: 4096,
    text: {
      format: {
        type: 'json_schema',
        name: 'app_comparison',
        strict: true,
        schema: COMPARISON_JSON_SCHEMA as unknown as Record<string, unknown>,
      },
    },
  })

  if (response.status !== 'completed') {
    logger.warn(
      { status: response.status, details: response.incomplete_details },
      'lookup response did not complete',
    )
    throw new Error(`response status: ${response.status}`)
  }

  return appComparisonSchema.parse(JSON.parse(response.output_text))
}

export async function lookupApp(url: string): Promise<AppComparison> {
  const store = detectStore(url)
  if (store === null) {
    throw BadRequest(
      'Not a recognized App Store or Google Play URL. Expected an apps.apple.com or play.google.com link.',
    )
  }

  logger.info({ url, store }, 'app lookup started')

  // Mini models occasionally emit degenerate/truncated JSON — one retry
  // recovers most of those cases before we surface an error.
  let parsed: AppComparison
  try {
    parsed = await runLookupCall(url)
  } catch (firstErr) {
    logger.warn({ err: firstErr }, 'lookup attempt 1 failed, retrying once')
    try {
      parsed = await runLookupCall(url)
    } catch (err) {
      logger.error({ err }, 'lookup failed after retry')
      throw UpstreamError(
        'The AI lookup failed to return usable data. Please try again.',
      )
    }
  }

  if (parsed.appStore === null && parsed.googlePlay === null) {
    throw NotFound('Could not find this app on either store.')
  }

  logger.info(
    {
      url,
      foundAppStore: parsed.appStore !== null,
      foundGooglePlay: parsed.googlePlay !== null,
    },
    'app lookup finished',
  )

  return parsed
}
