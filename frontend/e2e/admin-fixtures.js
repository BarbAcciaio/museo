import { test as base, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'

// Optional, explicit mode for exercising the compiled UI without a local HTTP server.
// API requests remain controlled by the individual scenario's route fixtures.
export const test = base.extend({
  page: async ({ page }, run) => {
    if (process.env.ADMIN_STATIC_DIST) {
      const root = path.resolve(process.env.ADMIN_STATIC_DIST)
      await page.route('http://localhost:5173/**', async route => {
        const pathname = new URL(route.request().url()).pathname
        if (pathname.startsWith('/api/')) return route.fulfill({ status: 503, json: { data: null, error: { code: 'unavailable' } } })
        const file = pathname.startsWith('/assets/') ? path.join(root, 'assets', path.basename(pathname)) : path.join(root, 'index.html')
        const contentType = file.endsWith('.js') ? 'text/javascript' : file.endsWith('.css') ? 'text/css' : file.endsWith('.svg') ? 'image/svg+xml' : 'text/html'
        await route.fulfill({ body: await readFile(file), contentType })
      })
    }
    await run(page)
  },
})
export { expect }
