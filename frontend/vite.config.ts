import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Prices live in the backend; the frontend reads the same file so there is never a second copy.
const PRICING_CONFIG_PATH = fileURLToPath(new URL('../backend/src/lib/pricing-config.ts', import.meta.url))

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@pricing-config': PRICING_CONFIG_PATH } },
  server: { fs: { allow: ['..'] } },
})
