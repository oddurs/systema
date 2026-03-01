import { defineConfig } from 'vite'
import { resolve } from 'node:path'
import { readdirSync } from 'node:fs'

// Collect all HTML pages for multi-page mode
const pagesDir = resolve(__dirname, 'pages')
const pages: Record<string, string> = {}

try {
  for (const file of readdirSync(pagesDir)) {
    if (file.endsWith('.html')) {
      const name = file.replace('.html', '')
      pages[name] = resolve(pagesDir, file)
    }
  }
} catch {
  // pages dir may not exist yet
}

export default defineConfig({
  root: resolve(__dirname, 'pages'),
  server: {
    port: 5173,
  },
  build: {
    rollupOptions: {
      input: pages,
    },
  },
})
