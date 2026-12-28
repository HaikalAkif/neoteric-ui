import { Link } from '@tanstack/react-router'
import { Fragment, useMemo, useState } from 'react'

import { addCommand, pages, RELEASED, slug, type Block } from '../docs/content'
import { sources } from '../docs/demos'
import { Code, Run } from './code'
import { Rail } from './rail'

/** `code` and [links](/docs) in a line of text. */
function Text({ children }: { children: string }) {
  return children.split(/(`[^`]+`|\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    if (part.startsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part)
    if (!link) return <Fragment key={i}>{part}</Fragment>
    return /^\/(docs|changelog)(?!.*\.md$)/.test(link[2]) ? (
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

function Part({ block }: { block: Block }) {
  if (typeof block === 'string') return <p><Text>{block}</Text></p>
  if ('list' in block) return <ul>{block.list.map((line) => <li key={line}><Text>{line}</Text></li>)}</ul>
  if ('code' in block) return <Code file={block.file}>{block.code}</Code>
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

function Demo({ name, title }: { name: string; title: string }) {
  const [view, setView] = useState<'preview' | 'code'>('preview')
  const [phone, setPhone] = useState(false)
  return (
    <section className="demo" aria-label={`${title} example`}>
      <div className="demo-bar">
        <button type="button" aria-pressed={view === 'preview'} onClick={() => setView('preview')}>Preview</button>
        <button type="button" aria-pressed={view === 'code'} onClick={() => setView('code')}>Code</button>
        <span />
        {view === 'preview' && <button type="button" className="demo-width" aria-pressed={phone} onClick={() => setPhone(!phone)}>Phone width</button>}
        <a href={`/preview/${name}`}>Full page</a>
      </div>
      <iframe hidden={view === 'code'} src={`/preview/${name}`} title={`${title}, live`} loading="lazy" data-phone={phone ? '' : undefined} />
      {view === 'code' && <Code file="app.tsx">{sources[name]}</Code>}
    </section>
  )
}

export function DocsPage({ path }: { path: string }) {
  const page = pages.find((p) => p.path === path)
  const titles = useMemo(() => [...(page?.item && RELEASED ? ['Install'] : []), ...(page?.sections.map((s) => s.title) ?? [])], [page])
  if (!page) return null
  const order = pages.filter((p) => p.group !== 'More')
  const at = order.indexOf(page)
  const before = order[at - 1]
  const next = at < 0 ? undefined : order[at + 1]
  return (
    <>
      <main id="content" key={path}>
        <h1>
          {page.title}
          {page.badge && <small className="pill" data-kind={page.badge}>{page.badge}</small>}
        </h1>
        <p className="summary">{page.summary}</p>
        {page.demo && <Demo name={page.demo} title={page.title} />}
        {page.item && RELEASED && (
          <section>
            <h2 id="install">Install</h2>
            <Run>{addCommand(page.item)}</Run>
            <p>
              <Text>{'Place it inside a [scene](/docs/scenes). Not using shadcn? See [Installation](/docs/installation).'}</Text>
            </p>
          </section>
        )}
        {page.sections.map(({ title, body }) => (
          <section key={title}>
            <h2 id={slug(title)}>{title}</h2>
            {body.map((block, i) => <Part key={i} block={block} />)}
          </section>
        ))}
        <p className="as-text">
          <a href={`${path === '/docs' ? '/docs/introduction' : path}.md`}>This page as Markdown</a>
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
      </main>
      <Rail key={`rail ${path}`} titles={titles} />
    </>
  )
}
