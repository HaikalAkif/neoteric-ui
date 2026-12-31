import { StartClient } from '@tanstack/react-start/client'
import { startTransition, StrictMode } from 'react'
import { hydrateRoot } from 'react-dom/client'

/** Pages that need a browser. What they are made of is asked for now, and not when React gets there. */
const SOON: Record<string, () => Promise<unknown>> = {
  '/': () => import('./home/home'),
  '/gallery': () => import('./site/live-wall'),
  '/showcase': () => Promise.all([import('./showcase/showcase'), location.hash.length < 2 && import('./showcase/today')]),
}
SOON[location.pathname]?.().catch(() => {})

startTransition(() => {
  hydrateRoot(
    document,
    <StrictMode>
      <StartClient />
    </StrictMode>,
  )
})
