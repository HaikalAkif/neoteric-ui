import { useEffect, useRef, useState } from 'react'

import { slug } from '../docs/content'

/** The sections of a page on a line. A marker glides to the one being read. */
export function Rail({ titles }: { titles: string[] }) {
  const list = useRef<HTMLUListElement>(null)
  const [active, setActive] = useState(0)
  const [mark, setMark] = useState({ top: 0, height: 0 })

  useEffect(() => {
    const look = () => {
      const tops = titles.map((title) => document.getElementById(slug(title))?.getBoundingClientRect().top ?? Infinity)
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4
      // Near the end a short section can never reach the top, so the last one on screen counts there.
      const line = atEnd ? innerHeight : Math.min(160, innerHeight / 3)
      setActive(Math.max(0, tops.filter((top) => top < line).length - 1))
    }
    look()
    addEventListener('scroll', look, { passive: true })
    addEventListener('resize', look)
    return () => {
      removeEventListener('scroll', look)
      removeEventListener('resize', look)
    }
  }, [titles])

  useEffect(() => {
    const item = list.current?.children[active] as HTMLElement | undefined
    if (item) setMark({ top: item.offsetTop, height: item.offsetHeight })
  }, [active, titles])

  return (
    <nav className="on-page" aria-label="On this page">
      <h2>On this page</h2>
      <ul ref={list} style={{ '--mark-top': `${mark.top}px`, '--mark-height': `${mark.height}px` } as React.CSSProperties}>
        {titles.map((title, i) => (
          <li key={title}>
            <a href={`#${slug(title)}`} aria-current={i === active ? 'location' : undefined}>
              {title}
            </a>
          </li>
        ))}
      </ul>
      <a className="to-top" href="#top">
        Back to top
      </a>
    </nav>
  )
}
