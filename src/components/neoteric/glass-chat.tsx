'use client'

import { memo, useEffect, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react'

import { GlassPane, type GlassPaneProps } from './glass-pane'

export type ChatMessage = { id: string; from: 'me' | 'them'; text: string }
export type GlassChatProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  label: string
  messages: ChatMessage[]
  onSend: (text: string) => void
  /** An answer is on its way. The send button becomes Stop. */
  busy?: boolean
  onStop?: () => void
  /** Offers to try the last answer again. */
  onRetry?: () => void
  /** Questions to begin with, shown while there are no messages. */
  suggestions?: string[]
  /** Shown while there are no messages, above the suggestions. */
  welcome?: ReactNode
  placeholder?: string
  /** Shows the text of a message, for example as Markdown. Keep it outside the component. */
  render?: (text: string) => ReactNode
}

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
)

function Copy({ text, what }: { text: string; what: string }) {
  const [said, setSaid] = useState('')
  useEffect(() => {
    if (!said) return
    const timer = setTimeout(() => setSaid(''), 1600)
    return () => clearTimeout(timer)
  }, [said])
  return (
    <button type="button" aria-label={said || what} onClick={() => navigator.clipboard.writeText(text).then(() => setSaid('Copied'), () => setSaid('Not copied'))}>
      <Icon d={said === 'Copied' ? 'm5 10.5 3.5 3.500L15 6.500' : 'M7.500 7.500h9v9h-9zM4 12.500H3.500v-9h9V4'} />
    </button>
  )
}

/** Text with `code` and fenced blocks. A block that is still being written counts too. */
const plainText = (text: string) =>
  text.split(/(```[\s\S]*?(?:```|$))/).map((part, i) => {
    if (!part.startsWith('```')) return part.trim() && <p key={i}>{part.trim().split(/(`[^`\n]+`)/).map((bit, k) => (bit.length > 2 && bit.startsWith('`') ? <code key={k}>{bit.slice(1, -1)}</code> : bit))}</p>
    const code = part.replace(/^```[^\n]*\n?/, '').replace(/\n?`{0,3}$/, '')
    return (
      <div key={i} className="glass-chat-code">
        <pre tabIndex={0}>
          <code>{code}</code>
        </pre>
        <Copy text={code} what="Copy the code" />
      </div>
    )
  })

const Message = memo(function Message({ message, render, live }: { message: ChatMessage; render: (text: string) => ReactNode; live: boolean }) {
  return (
    <li data-from={message.from} data-live={live ? '' : undefined}>
      <span className="glass-unseen">{message.from === 'me' ? 'You said:' : 'The answer:'}</span>
      <div className="glass-chat-text">{message.from === 'me' ? <p>{message.text}</p> : render(message.text)}</div>
    </li>
  )
})

/** A conversation with an AI, or with a person. It stays at the newest words until someone scrolls up. */
export function GlassChat({ label, messages, onSend, busy = false, onStop, onRetry, suggestions = [], welcome, placeholder = 'Write a message', render = plainText, className = '', ...glass }: GlassChatProps) {
  const [draft, setDraft] = useState('')
  const [field, setField] = useState<HTMLElement | null>(null)
  const [away, setAway] = useState(false)
  const log = useRef<HTMLDivElement>(null)
  const box = useRef<HTMLTextAreaElement>(null)
  const list = useRef<HTMLOListElement>(null)
  const atEnd = useRef(true)
  const top = useRef(0)
  const last = messages.at(-1)
  const waiting = busy && last?.from !== 'them'

  const toEnd = () => {
    atEnd.current = true
    log.current!.scrollTop = log.current!.scrollHeight
    top.current = log.current!.scrollTop
  }
  const onScroll = () => {
    const { scrollHeight, scrollTop, clientHeight } = log.current!
    // Only going up leaves the end. When the messages grow, the end moves away by itself.
    atEnd.current = scrollHeight - scrollTop - clientHeight < 32 || (atEnd.current && scrollTop >= top.current)
    top.current = scrollTop
    setAway(!atEnd.current)
  }
  /** Goes along with new words. The page tells of a scroll only later, so it first looks whether someone has just gone up. */
  const follow = () => {
    onScroll()
    if (atEnd.current) toEnd()
  }
  useLayoutEffect(follow, [messages, busy])
  useLayoutEffect(() => {
    // The room for the messages changes with the window, and old messages get their true height only when they come into sight.
    const size = new ResizeObserver(follow)
    size.observe(log.current!)
    size.observe(list.current!)
    return () => size.disconnect()
  }, [])

  const send = (text: string) => {
    if (busy || !text.trim()) return
    atEnd.current = true
    onSend(text.trim())
    setDraft('')
    box.current?.focus()
  }
  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (busy) onStop?.()
    else send(draft)
  }
  const onKeyDown = (e: KeyboardEvent) => {
    // While a word is put together, as in Japanese, Enter belongs to the keyboard.
    if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return
    e.preventDefault()
    send(draft)
  }

  return (
    <GlassPane radius={28} lensRadius={20} {...glass} role="group" aria-label={label} className={`glass-chat ${className}`} lensOn={field}>
      <div ref={log} className="glass-chat-log" role="region" aria-label={`${label}, messages`} aria-busy={busy} tabIndex={0} onScroll={onScroll}>
        {!messages.length && (
          <div className="glass-chat-start">
            {welcome}
            {suggestions.map((text) => (
              <button key={text} type="button" onClick={() => send(text)}>
                {text}
              </button>
            ))}
          </div>
        )}
        <ol ref={list}>
          {messages.map((message) => (
            <Message key={message.id} message={message} render={render} live={busy && message === last && message.from === 'them'} />
          ))}
        </ol>
        {waiting && (
          <div className="glass-chat-wait" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
        )}
        {!busy && last?.from === 'them' && (
          <div className="glass-chat-after">
            <Copy text={last.text} what="Copy the answer" />
            {onRetry && (
              <button type="button" aria-label="Try again" onClick={onRetry}>
                <Icon d="M16 10a6 6 0 1 1-1.800-4.300L16 7.500M16 3.500v4h-4" />
              </button>
            )}
          </div>
        )}
      </div>
      {/* An answer is read out once it is whole, not word by word. */}
      <span className="glass-unseen" role="status">
        {busy ? 'Answering' : last?.from === 'them' ? last.text : ''}
      </span>
      {away && (
        <button type="button" className="glass-chat-down" onClick={toEnd}>
          <Icon d="M10 4v12m-5-5 5 5 5-5" />
          Latest
        </button>
      )}
      <form ref={setField} data-lens-on="" onSubmit={onSubmit}>
        <textarea ref={box} rows={1} value={draft} aria-label={placeholder} placeholder={placeholder} onChange={(e) => setDraft(e.target.value)} onKeyDown={onKeyDown} />
        <button type="submit" aria-label={busy ? 'Stop' : 'Send'} disabled={busy ? !onStop : !draft.trim()}>
          <Icon d={busy ? 'M6 6h8v8H6z' : 'M10 16V4M5 9l5-5 5 5'} />
        </button>
      </form>
    </GlassPane>
  )
}
