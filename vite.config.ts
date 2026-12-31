import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

import { docs } from './scripts/docs-plugin.ts'
import { pages } from './src/docs/content.ts'

const demos = pages.flatMap((page) => (page.demo ? [page.demo] : []))

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    docs(),
    tanstackStart({
      prerender: { enabled: true, crawlLinks: true, failOnError: true, filter: ({ path }) => !/\.(md|txt)$|#/.test(path) },
      pages: [{ path: '/gallery' }, { path: '/showcase' }, ...pages.map((page) => ({ path: page.path })), ...demos.map((name) => ({ path: `/preview/${name}` }))],
    }),
    react(),
  ],
})
