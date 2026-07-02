import { serve } from '@hono/node-server'
import './config/env' // validate env before anything else
import { createApp } from './app'
import { logger } from './lib/logger'

const port = Number(process.env.PORT) || 3001
const app = createApp()

const server = serve({ fetch: app.fetch, port }, (info) => {
  logger.info(`API listening on http://localhost:${info.port}`)
})

function shutdown(signal: string) {
  logger.info(`${signal} received, shutting down`)
  server.close(() => process.exit(0))
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))
