import { useEffect, useState, type ReactNode } from 'react'

import { RUNNERS } from '../docs/content'

const KINDS = ['note', 'text', 'word', 'tag', 'attribute', 'number']
const TOKENS =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('[^'\n]*'|"[^"\n]*"|`[^`]*`)|\b(import|from|export|default|function|const|return|type|if|new|async|await|true|false|null)\b|(<\/?[A-Za-z][\w.]*|<\/?>|(?<!=)\/?>)|\b([A-Za-z][\w-]*(?==["{]))|\b(\d[\d.]*)\b/g

function paint(code: string) {
  const out: ReactNode[] = []
  let end = 0
  for (const m of code.matchAll(TOKENS)) {
    const kind = KINDS[m.slice(1).findIndex((part) => part !== undefined)]
    out.push(code.slice(end, m.index), <span key={m.index} data-token={kind}>{m[0]}</span>)
    end = m.index + m[0].length
  }
  out.push(code.slice(end))
  return out
}

function Copy({ text }: { text: string }) {
  const [said, setSaid] = useState('')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setSaid('Copied')
    } catch {
      setSaid('Not copied')
    }
    setTimeout(() => setSaid(''), 1600)
  }
  return (
    <>
      <span className="said" role="status">{said}</span>
      <button type="button" className="copy" onClick={copy} aria-label="Copy the code">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {said === 'Copied' ? <path d="m5 13 4 4L19 7" /> : <path d="M9 9h11v11H9zM5 15H4V4h11v1" />}
        </svg>
      </button>
    </>
  )
}

/** Commands and plain text have no lines of their own to keep, so they may wrap. */
const isPlain = (file: string) => /\.txt$|^Terminal$/.test(file)

export function Code({ children, file = 'example.tsx' }: { children: string; file?: string }) {
  const code = children.trim()
  return (
    <div className="code">
      <div className="code-top">
        <span className="code-file">{file}</span>
        <Copy text={code} />
      </div>
      <pre tabIndex={0} data-wrap={isPlain(file) || undefined}>
        <code>{isPlain(file) ? code : paint(code)}</code>
      </pre>
    </div>
  )
}

type Runner = keyof typeof RUNNERS
const names = Object.keys(RUNNERS) as Runner[]
const CHOSEN = 'neoteric-runner'

/** A command for each package manager. A choice counts for every command on the site. */
export function Run({ children }: { children: string }) {
  const [runner, setRunner] = useState<Runner>('npm')
  useEffect(() => {
    const read = () => {
      try {
        const saved = localStorage.getItem('runner') as Runner
        if (names.includes(saved)) setRunner(saved)
      } catch {
        // Storage is blocked: npm stays.
      }
    }
    const chosen = (e: Event) => setRunner((e as CustomEvent<Runner>).detail)
    read()
    addEventListener(CHOSEN, chosen)
    return () => removeEventListener(CHOSEN, chosen)
  }, [])
  const choose = (name: Runner) => {
    try {
      localStorage.setItem('runner', name)
    } catch {
      // The choice still counts on this page.
    }
    dispatchEvent(new CustomEvent(CHOSEN, { detail: name }))
  }
  return (
    <div className="code">
      <div className="code-top" role="group" aria-label="Package manager">
        {names.map((name) => (
          <button key={name} type="button" className="runner" aria-pressed={name === runner} onClick={() => choose(name)}>
            {name}
          </button>
        ))}
        <Copy text={`${RUNNERS[runner]} ${children}`} />
      </div>
      <pre tabIndex={0} data-wrap>
        <code>
          <span data-token="word">{RUNNERS[runner]}</span> {children}
        </code>
      </pre>
    </div>
  )
}

/** The same thing for several tools. All of them are in the page, so that search engines and the browser's own search know them. */
export function Tabs({ label, tabs }: { label: string; tabs: { name: string; file: string; code: string; note: ReactNode }[] }) {
  const [chosen, setChosen] = useState(tabs[0].name)
  const now = tabs.find((tab) => tab.name === chosen) ?? tabs[0]
  return (
    <>
      <div className="code">
        <div className="code-top" role="group" aria-label={label}>
          <span className="runners">
            {tabs.map(({ name }) => (
              <button key={name} type="button" className="runner" aria-pressed={name === now.name} onClick={() => setChosen(name)}>
                {name}
              </button>
            ))}
          </span>
          <Copy key={now.name} text={now.code} />
        </div>
        {tabs.map(({ name, file, code }) => (
          <div key={name} hidden={name !== now.name}>
            {file !== 'Terminal' && file !== 'address.txt' && <p className="code-where">{file}</p>}
            <pre tabIndex={0} data-wrap>
              <code>{isPlain(file) ? code : paint(code)}</code>
            </pre>
          </div>
        ))}
      </div>
      {tabs.map(({ name, note }) => (
        <p key={name} hidden={name !== now.name}>{note}</p>
      ))}
    </>
  )
}
