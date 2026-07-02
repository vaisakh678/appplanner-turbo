import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger as honoLogger } from 'hono/logger'
import { APIError } from './lib/api-error'
import { logger } from './lib/logger'
import { routes } from './routes'

export function createApp() {
  const app = new Hono()

  app.use(honoLogger())
  app.use('*', cors())

  app.onError((err, c) => {
    if (err instanceof APIError) {
      return c.json({ error: err.message }, err.status)
    }
    logger.error({ err }, 'unhandled error')
    return c.json({ error: 'Internal server error' }, 500)
  })

  app.get('/', (c) => c.json({ name: 'App Planner API' }))
  app.route('/api/v1', routes)

  return app
}
