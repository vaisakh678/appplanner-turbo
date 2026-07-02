import { Hono } from 'hono'
import { healthRoute } from './health-route'
import { lookupRoute } from './lookup-route'

export const routes = new Hono()
  .route('/health', healthRoute)
  .route('/lookup', lookupRoute)
