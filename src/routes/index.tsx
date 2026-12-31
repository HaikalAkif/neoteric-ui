import { ClientOnly, createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense } from 'react'

import { ABOUT, pages, RELEASED, REPO, SITE } from '../docs/content'
import '../home/home.css'
import { seo } from '../site/seo'

const Home = lazy(() => import('../home/home'))

/** For search engines and until the room is ready, which needs a browser. */
const Words = () => (
  <main className="home-words">
    <h1>Neoteric UI: HyperGlass components for React</h1>
    <p>{ABOUT}</p>
    <p>
      <a href="/docs">Get started with Neoteric UI</a> or see <a href={REPO}>Neoteric UI on GitHub</a>.
    </p>
    <ul>
      {pages.map((page) => (
        <li key={page.path}>
          <a href={page.path}>{page.title}</a>: {page.summary}
        </li>
      ))}
    </ul>
  </main>
)

export const Route = createFileRoute('/')({
  head: () => {
    const page = seo({
      path: '/',
      title: 'Neoteric UI: HyperGlass components for React',
      description: ABOUT,
      data: [
        { '@type': 'WebSite', name: 'Neoteric UI', alternateName: ['NeotericUI', 'neoteric-ui', 'Neoteric'], url: `${SITE}/`, description: ABOUT, sameAs: [REPO] },
        {
          '@type': 'SoftwareSourceCode',
          name: 'Neoteric UI',
          description: ABOUT,
          url: `${SITE}/`,
          sameAs: [REPO],
          programmingLanguage: 'TypeScript',
          runtimePlatform: 'React 19',
          author: { '@type': 'Person', name: 'HaikalAkif', url: 'https://haikalakif.com' },
          ...(RELEASED ? { codeRepository: REPO, license: 'https://opensource.org/license/mit' } : {}),
        },
      ],
    })
    return { ...page, meta: [...page.meta, { name: 'theme-color', content: '#04070b' }, { name: 'color-scheme', content: 'dark' }] }
  },
  component: () => (
    <ClientOnly fallback={<Words />}>
      <Suspense fallback={<Words />}>
        <Home />
      </Suspense>
    </ClientOnly>
  ),
})
