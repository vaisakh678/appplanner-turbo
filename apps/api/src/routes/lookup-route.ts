import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { lookupApp } from '../services/lookup-service'

const bodySchema = z.object({
  url: z.string().min(1, 'url is required'),
})

export const lookupRoute = new Hono().post(
  '/',
  zValidator('json', bodySchema),
  async (c) => {
    const { url } = c.req.valid('json')
    const comparison = await lookupApp(url)
    return c.json(comparison)
  },
)
