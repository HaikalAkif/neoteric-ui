import '@fontsource-variable/hanken-grotesk'
import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router'

const ICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='16' r='14' fill='%231d3a47'/%3E%3Cpath d='M6 20A11 11 0 0 1 20 6' fill='none' stroke='%23cfe6df' stroke-width='3' stroke-linecap='round'/%3E%3C/svg%3E"

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      { title: 'Neoteric UI: glass components for React' },
      { name: 'description', content: 'Glass components for React that bend what is behind them. Open source, in development.' },
    ],
    links: [{ rel: 'icon', href: ICON }],
  }),
  component: () => (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <Outlet />
        <Scripts />
      </body>
    </html>
  ),
})
