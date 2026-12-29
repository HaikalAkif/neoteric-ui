'use client'

import { useLayoutEffect, useRef, useState } from 'react'

import { GlassPane, type GlassPaneProps } from './glass-pane'

/** Always seven places when there are more pages than that, so that nothing moves under the pointer. */
function places(page: number, pages: number): (number | string)[] {
  const run = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i)
  if (pages <= 7) return run(1, pages)
  if (page <= 4) return [...run(1, 5), 'after', pages]
  if (page >= pages - 3) return [1, 'before', ...run(pages - 4, pages)]
  return [1, 'before', page - 1, page, page + 1, 'after', pages]
}

/** Pages of a long list. The lens glides to the open one. */
export function GlassPagination({ page, pages, onChange, label = 'Pages', className = '', ...pane }: Omit<GlassPaneProps, 'children' | 'lensOn' | 'onChange'> & { page: number; pages: number; onChange: (page: number) => void; label?: string }) {
  const root = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState<HTMLElement | null>(null)
  useLayoutEffect(() => setOn(root.current!.querySelector<HTMLElement>('[aria-current]')), [page, pages])
  const arrow = (name: string, to: number, path: string) => (
    <button type="button" aria-label={name} aria-disabled={to < 1 || to > pages || undefined} onClick={() => to >= 1 && to <= pages && onChange(to)}>
      <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={path} />
      </svg>
    </button>
  )
  return (
    <GlassPane radius={20} lensRadius={12} {...pane} ref={root} as="nav" aria-label={label} className={`glass-pages ${className}`} lensOn={on}>
      {arrow('Previous page', page - 1, 'm10 3-5 5 5 5')}
      {places(page, pages).map((n) =>
        typeof n === 'string' ? (
          <span key={n} aria-hidden="true">
            …
          </span>
        ) : (
          <button key={n} type="button" aria-label={`Page ${n}`} aria-current={n === page ? 'page' : undefined} data-lens-on={n === page ? '' : undefined} data-near={pages > 4 && n !== page && n !== 1 && n !== pages ? '' : undefined} onClick={() => onChange(n)}>
            {n}
          </button>
        ),
      )}
      {arrow('Next page', page + 1, 'm6 3 5 5-5 5')}
    </GlassPane>
  )
}
