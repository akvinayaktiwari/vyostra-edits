// Local dev server: `npm run dev`.
import { serve } from '@hono/node-server'
import { app } from './app.js'

const port = Number(process.env.PORT ?? 8787)
serve({ fetch: app.fetch, port }, () => console.log(`Vyostra Edits API on http://localhost:${port}`))
