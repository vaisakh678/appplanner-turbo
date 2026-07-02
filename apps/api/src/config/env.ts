import { z } from 'zod'

// Load .env if present (native Node, no dotenv dependency). Missing file is
// fine — e.g. in production the platform injects real env vars.
try {
  process.loadEnvFile()
} catch {
  // no .env file — rely on the process environment
}

const envSchema = z.object({
  OPENAI_API_KEY: z.string().min(1, 'OPENAI_API_KEY is required'),
  OPENAI_LOOKUP_MODEL: z.string().default('gpt-4o-mini'),
  LOG_LEVEL: z
    .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace'])
    .default('info'),
})

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
  console.error('❌ Invalid environment variables:')
  console.error(parsed.error.flatten().fieldErrors)
  process.exit(1)
}

export const env = parsed.data
