import { fileURLToPath } from 'node:url'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'

// Tests check production URLs, canonicals and the sitemap, so they read .env.production.
export default defineConfig({
  resolve: { alias: { '@pricing-config': fileURLToPath(new URL('../backend/src/lib/pricing-config.ts', import.meta.url)) } },
  test: { env: loadEnv('production', process.cwd(), 'VITE_'), include: ['src/**/*.test.ts'] },
})
