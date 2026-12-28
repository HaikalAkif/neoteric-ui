'use client'

import { Fragment } from 'react'

import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassCrumb = { label: string; href?: string; onPress?: () => void }

/** The way back up from a page. The last one is the page itself. */
export function GlassBreadcrumbs({ items, label = 'Breadcrumbs', className = '', ...pane }: Omit<GlassPaneProps, 'children' | 'lensOn'> & { items: GlassCrumb[]; label?: string }) {
  return (
    <GlassPane radius={16} {...pane} as="nav" aria-label={label} className={`glass-crumbs ${className}`}>
      <ol>
        {items.map((item, i) => {
          const last = i === items.length - 1
          return (
            <Fragment key={i}>
              <li>
                {last ? (
                  <span aria-current="page">{item.label}</span>
                ) : item.href ? (
                  <a href={item.href} onClick={item.onPress}>
                    {item.label}
                  </a>
                ) : (
                  <button type="button" onClick={item.onPress}>
                    {item.label}
                  </button>
                )}
              </li>
              {!last && (
                <li aria-hidden="true">
                  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m6 3 5 5-5 5" />
                  </svg>
                </li>
              )}
            </Fragment>
          )
        })}
      </ol>
    </GlassPane>
  )
}
