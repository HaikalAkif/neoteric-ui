import { createRouter } from '@tanstack/react-router'

import { routeTree } from './routeTree.gen'
import { Missing } from './site/missing'

export const getRouter = () => createRouter({ routeTree, scrollRestoration: true, defaultPreload: 'intent', defaultNotFoundComponent: Missing })

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
