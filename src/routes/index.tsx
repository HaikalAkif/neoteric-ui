import { ClientOnly, createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense } from 'react'

import '../home/home.css'

const Home = lazy(() => import('../home/home'))

/** For search engines and until the room is ready, which needs a browser. */
const Words = () => (
  <main className="home-words">
    <h1>Neoteric UI</h1>
    <p>Glass components for React, in development.</p>
    <a href="/docs">Read the docs</a>
  </main>
)

export const Route = createFileRoute('/')({
  head: () => ({ meta: [{ name: 'theme-color', content: '#04070b' }, { name: 'color-scheme', content: 'dark' }] }),
  component: () => (
    <ClientOnly fallback={<Words />}>
      <Suspense fallback={<Words />}>
        <Home />
      </Suspense>
    </ClientOnly>
  ),
})
