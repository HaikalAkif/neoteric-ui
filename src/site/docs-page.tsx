import { Link } from '@tanstack/react-router'
import { Fragment, useState, type ReactNode } from 'react'

import { addCommand, pages, RELEASED, slug, type Block } from '../docs/content'
import { sources } from '../docs/demos'

/** `code` and [links](/docs) in a line of text. */
function Text({ children }: { children: string }) {
  return children.split(/(`[^`]+`|\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    if (part.startsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part)
    if (!link) return <Fragment key={i}>{part}</Fragment>
    return link[2].startsWith('/docs') ? (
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

const TOKENS = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('[^'\n]*'|"[^"\n]*"|`[^`]*`)|\b(import|from|export|default|function|const|return|type|if|new|async|await)\b|(<\/?[A-Za-z][\w.]*|\/?>)/g
function paint(code: string) {
  const out: ReactNode[] = []
  let end = 0
  for (const m of code.matchAll(TOKENS)) {
    const kind = m[1] ? 'note' : m[2] ? 'text' : m[3] ? 'word' : 'tag'
    out.push(code.slice(end, m.index), <span key={m.index} data-token={kind}>{m[0]}</span>)
    end = m.index + m[0].length
  }
  out.push(code.slice(end))
  return out
}

function Code({ children }: { children: string }) {
  const [said, setSaid] = useState('Copy')
  const code = children.trim()
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setSaid('Copied')
    } catch {
      setSaid('Not copied')
    }
    setTimeout(() => setSaid('Copy'), 1600)
  }
  return (
    <div className="code">
      <pre tabIndex={0}>
        <code>{code.startsWith('npx') ? code : paint(code)}</code>
      </pre>
      <button type="button" onClick={copy} aria-live="polite">
        {said}
      </button>
    </div>
  )
}

function Part({ block }: { block: Block }) {
  if (typeof block === 'string') return <p><Text>{block}</Text></p>
  if ('list' in block) return <ul>{block.list.map((line) => <li key={line}><Text>{line}</Text></li>)}</ul>
  if ('code' in block) return <Code>{block.code}</Code>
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
      {view === 'code' && <Code>{sources[name]}</Code>}
    </section>
  )
}

export function DocsPage({ path }: { path: string }) {
  const at = pages.findIndex((p) => p.path === path)
  const page = pages[at]
  if (!page) return null
  const next = pages[at + 1]
  return (
    <>
      <main id="content" key={path}>
        <h1>{page.title}</h1>
        <p className="summary">{page.summary}</p>
        {page.demo && <Demo name={page.demo} title={page.title} />}
        {page.item && RELEASED && (
          <section>
            <h2 id="install">Install</h2>
            <Code>{addCommand(page.item)}</Code>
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
        <footer>
          <a href={`${path === '/docs' ? '/docs/introduction' : path}.md`}>This page as Markdown</a>
          {next && <Link to={next.path}>Next: {next.title}</Link>}
        </footer>
      </main>
      <nav className="on-page" aria-label="On this page">
        <h2>On this page</h2>
        <ul>
          {[...(page.item && RELEASED ? ['Install'] : []), ...page.sections.map((s) => s.title)].map((title) => (
            <li key={title}><a href={`#${slug(title)}`}>{title}</a></li>
          ))}
        </ul>
      </nav>
    </>
  )
}
