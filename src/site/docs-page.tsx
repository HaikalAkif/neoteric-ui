import { ClientOnly, Link } from '@tanstack/react-router'
import { Fragment, lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'

import type { Body } from '../docs/body'
import { shows } from '../docs/demos'
import { addCommand, pages, RELEASED, slug } from '../docs/pages'
import type { Block } from '../docs/site'
import { backdropOf, type Backdrop } from './backdrops'
import { Code, Run, Tabs } from './code'
import type { Size, View } from './demo-bar'
import { tellGlass, useGlass } from './glass'
import { Rail } from './rail'

/** `code` and [links](/docs) in a line of text. */
function Text({ children }: { children: string }) {
  return children.split(/(`[^`]+`|\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    if (part.startsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part)
    if (!link) return <Fragment key={i}>{part}</Fragment>
    return /^\/(docs|changelog|gallery|privacy|terms)(?!.*(\.md$|#))/.test(link[2]) ? (
      <Link key={i} to={link[2]}>
        {link[1]}
      </Link>
    ) : (
      <a key={i} href={link[2]}>
        {link[1]}
      </a>
    )
  })
}

const parts = Object.fromEntries(Object.entries(shows).map(([name, load]) => [name, lazy(load)]))

/** A page of the docs' own that runs, above its code. */
function Show({ name, file, source }: { name: string; file: string; source: string }) {
  const Page = parts[name]
  return (
    <div className="show">
      <div className="show-stage" data-show={name}>
        <ClientOnly>
          <Suspense>
            <Page />
          </Suspense>
        </ClientOnly>
      </div>
      <Code file={file}>{source}</Code>
    </div>
  )
}

function Part({ block, sources }: { block: Block; sources: Record<string, string> }) {
  if (typeof block === 'string') return <p><Text>{block}</Text></p>
  if ('list' in block) return <ul>{block.list.map((line) => <li key={line}><Text>{line}</Text></li>)}</ul>
  if ('code' in block) return <Code file={block.file}>{block.code}</Code>
  if ('show' in block) return <Show name={block.show} file={block.file} source={sources[block.show]} />
  if ('tabs' in block) return <Tabs label={block.label} tabs={block.tabs.map((tab) => ({ ...tab, note: <Text>{tab.note}</Text> }))} />
  if ('run' in block) return <Run>{block.run}</Run>
  if ('changes' in block) return (
    <ul className="changes">
      {block.changes.map(([kind, text]) => (
        <li key={text}>
          <small className="pill" data-kind={kind}>{kind}</small>
          <span><Text>{text}</Text></span>
        </li>
      ))}
    </ul>
  )
  if ('keys' in block) return (
    <dl className="rows">
      {block.keys.map(([keys, does]) => (
        <div key={keys}>
          <dt><kbd>{keys}</kbd></dt>
          <dd>{does}</dd>
        </div>
      ))}
    </dl>
  )
  return (
    <dl className="rows">
      {block.props.map(([name, type, what]) => (
        <div key={name}>
          <dt><code>{name}</code> <span>{type}</span></dt>
          <dd><Text>{what}</Text></dd>
        </div>
      ))}
    </dl>
  )
}

const DemoBar = lazy(() => import('./demo-bar').then((all) => ({ default: all.DemoBar })))
const Tune = lazy(() => import('./demo-bar').then((all) => ({ default: all.Tune })))
const BackdropBar = lazy(() => import('./demo-bar').then((all) => ({ default: all.BackdropBar })))

function Demo({ name, title, source }: { name: string; title: string; source: string }) {
  const [view, setView] = useState<View>('preview')
  const [size, setSize] = useState<Size>('desktop')
  const [backdrop, setBackdrop] = useState<Backdrop>(() => backdropOf(name))
  const [tuning, setTuning] = useState(false)
  const frame = useRef<HTMLIFrameElement>(null)
  const glass = useGlass()
  useEffect(() => void tellGlass(frame.current?.contentWindow, glass), [glass])
  // From page to page the frame stays, and only the component in it changes: a new frame would load a whole page each time.
  const [first] = useState(name)
  const [shown, setShown] = useState(name)
  if (shown !== name) {
    setShown(name)
    setView('preview')
    setSize('desktop')
    setBackdrop(backdropOf(name))
  }
  const inFrame = useRef(name)
  useEffect(() => {
    const page = frame.current?.contentWindow
    if (inFrame.current === name || !page) return
    inFrame.current = name
    if (page.showPreview) page.showPreview(name)
    else page.location.replace(`/preview/${name}`)
  }, [name])
  /** A frame that was still on its way when the page changed comes with the component of before. */
  const onLoad = () => {
    const page = frame.current?.contentWindow
    if (page && page.location.pathname.split('/')[2] !== name) page.location.replace(`/preview/${name}`)
  }
  const place = (next: Backdrop) => {
    setBackdrop(next)
    // Only what follows the `#` changes, so the component keeps its state.
    frame.current?.contentWindow?.location.replace(`/preview/${name}#${next}`)
  }
  return (
    <section id="preview" className="demo" aria-label={`${title} example`} data-view={view}>
      <div className="demo-bar">
        <ClientOnly>
          <Suspense>
            <DemoBar view={view} onView={setView} size={size} onSize={setSize} />
          </Suspense>
        </ClientOnly>
        <a href={`/preview/${name}#${backdrop}`} target="_blank" rel="noopener">
          New tab
          <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M8 4h8v8M16 4 5 15" />
          </svg>
        </a>
      </div>
      <div className="demo-stage" hidden={view === 'code'}>
        <iframe ref={frame} src={`/preview/${first}`} onLoad={onLoad} title={`${title}, live`} loading="lazy" data-size={size} />
      </div>
      {view === 'code' && <Code file="app.tsx">{source}</Code>}
      {view === 'preview' && (
        <div className="demo-bar demo-foot">
          <ClientOnly>
            <Suspense>
              <BackdropBar value={backdrop} onChange={place} tuning={tuning} onTune={setTuning} />
            </Suspense>
          </ClientOnly>
        </div>
      )}
      {view === 'preview' && tuning && (
        <Suspense>
          <Tune part={/export default function (\w+)/.exec(source)?.[1] ?? 'App'} />
        </Suspense>
      )}
    </section>
  )
}

export function DocsPage({ path, body }: { path: string; body: Body }) {
  const page = pages.find((p) => p.path === path)
  const titles = useMemo(() => [...(page?.demo ? ['Preview'] : []), ...(page?.item && RELEASED ? ['Install'] : []), ...body.sections.map((s) => s.title)], [page, body])
  if (!page) return null
  const order = pages.filter((p) => p.group !== 'More')
  const at = order.indexOf(page)
  const before = order[at - 1]
  const next = at < 0 ? undefined : order[at + 1]
  return (
    <>
      <main id="content">
        <Fragment key={`top ${path}`}>
          {path !== '/docs' && path.startsWith('/docs') && (
            <nav className="crumbs" aria-label="Breadcrumbs">
              <ol>
                <li><Link to="/docs" activeOptions={{ exact: true }}>Docs</Link></li>
                {page.demo && <li><Link to="/gallery" hash={page.group.toLowerCase()}>{page.group}</Link></li>}
                <li><span aria-current="page">{page.title}</span></li>
              </ol>
            </nav>
          )}
          <h1>
            {page.heading ?? page.title}
            {page.badge && <small className="pill" data-kind={page.badge}>{page.badge}</small>}
          </h1>
          <p className="summary">{page.summary}</p>
        </Fragment>
        {page.demo && <Demo key="demo" name={page.demo} title={page.title} source={body.source} />}
        <Fragment key={`rest ${path}`}>
          {page.item && RELEASED && (
            <section>
              <h2 id="install">Install</h2>
              <Run>{addCommand(page.item)}</Run>
              <p>
                <Text>{'Place it inside a [scene](/docs/scenes). Not using shadcn? See [Get started](/docs#install-without-shadcn).'}</Text>
              </p>
            </section>
          )}
          {body.sections.map(({ title, body: blocks }) => (
            <section key={title}>
              <h2 id={slug(title)}>{title}</h2>
              {blocks.map((block, i) => <Part key={i} block={block} sources={body.shows} />)}
            </section>
          ))}
          <p className="as-text">
            <a href={`${path === '/docs' ? '/docs/get-started' : path}.md`}>This page as Markdown</a>
          </p>
          {(before || next) && (
            <nav className="steps" aria-label="Previous and next page">
              {before && (
                <Link to={before.path} data-way="back">
                  <small>Previous</small>
                  {before.title}
                </Link>
              )}
              {next && (
                <Link to={next.path} data-way="on">
                  <small>Next</small>
                  {next.title}
                </Link>
              )}
            </nav>
          )}
        </Fragment>
      </main>
      <Rail key={`rail ${path}`} titles={titles} />
    </>
  )
}
