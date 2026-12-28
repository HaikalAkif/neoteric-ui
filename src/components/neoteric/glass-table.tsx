'use client'

import { useMemo, useState, type ReactNode } from 'react'

import { schedule } from './engine/renderer'
import { GlassPane, type GlassPaneProps } from './glass-pane'

export type GlassTableColumn<Row> = {
  /** The name of the value in a row. */
  key: keyof Row & string
  title: string
  /** `end` for numbers. */
  align?: 'start' | 'end'
  /** What a cell shows. The value itself by default. */
  show?: (row: Row) => ReactNode
  /** Off for a column that has no order. */
  sorts?: boolean
}
export type GlassTableProps<Row extends { id: string }> = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  /** Shown above the table, and names it. */
  label: string
  columns: GlassTableColumn<Row>[]
  rows: Row[]
  /** The column it is in order of at first. */
  sort?: { key: keyof Row & string; down?: boolean }
  /** The ids of the ticked rows. Give it with `onSelect`, and rows get boxes to tick. */
  selected?: string[]
  onSelect?: (ids: string[]) => void
  /** Shown when there are no rows. */
  empty?: ReactNode
}

const words = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })
/** Nothing comes last; numbers and dates by size, and the rest by its letters. */
export function compare(a: unknown, b: unknown) {
  if (a == null || b == null) return a == null ? (b == null ? 0 : 1) : -1
  if (typeof a === 'number' && typeof b === 'number') return a - b
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime()
  return words.compare(String(a), String(b))
}

/** Rows and columns. A press on a heading puts the rows in order, and the lens follows the pointer. */
export function GlassTable<Row extends { id: string }>({ label, columns, rows, sort: first, selected, onSelect, empty = 'Nothing here yet', className = '', ...glass }: GlassTableProps<Row>) {
  const [sort, setSort] = useState(first ?? null)
  const [near, setNear] = useState<HTMLElement | null>(null)
  const ordered = useMemo(() => {
    if (!sort) return rows
    const way = sort.down ? -1 : 1
    return [...rows].sort((a, b) => {
      const [x, y] = [a[sort.key], b[sort.key]]
      return compare(x, y) * (x == null || y == null ? 1 : way)
    })
  }, [rows, sort])
  const ticked = new Set(selected)
  const picks = !!selected && !!onSelect
  const all = rows.length > 0 && rows.every((row) => ticked.has(row.id))
  return (
    <GlassPane radius={22} lensRadius={11} {...glass} className={`glass-table ${className}`} lensOn={near}>
      <div className="glass-table-box" onScroll={schedule} tabIndex={0} role="region" aria-label={label}>
        <table>
          <caption>{label}</caption>
          <thead>
            <tr>
              {picks && (
                <th scope="col" className="glass-table-tick">
                  <label className="glass-check">
                    <input
                      type="checkbox"
                      aria-label="All rows"
                      ref={(el) => {
                        if (el) el.indeterminate = !all && ticked.size > 0
                      }}
                      checked={all}
                      onChange={() => onSelect(all ? [] : rows.map((row) => row.id))}
                    />
                  </label>
                </th>
              )}
              {columns.map(({ key, title, align, sorts = true }) => {
                const on = sort?.key === key
                return (
                  <th key={key} scope="col" data-align={align} aria-sort={on ? (sort.down ? 'descending' : 'ascending') : undefined}>
                    {sorts ? (
                      <button type="button" onClick={() => setSort({ key, down: on && !sort.down })}>
                        {title}
                        <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M8 13V3M4 7l4-4 4 4" />
                        </svg>
                      </button>
                    ) : (
                      title
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody onPointerLeave={() => setNear(null)}>
            {ordered.map((row) => (
              <tr key={row.id} data-row={row.id} data-ticked={ticked.has(row.id) ? '' : undefined} data-lens-on={near?.dataset.row === row.id ? '' : undefined} onPointerEnter={(e) => e.pointerType === 'mouse' && setNear(e.currentTarget)}>
                {picks && (
                  <td className="glass-table-tick">
                    <label className="glass-check">
                      <input type="checkbox" aria-label={String(row[columns[0].key])} checked={ticked.has(row.id)} onChange={() => onSelect(ticked.has(row.id) ? selected.filter((id) => id !== row.id) : [...selected, row.id])} />
                    </label>
                  </td>
                )}
                {columns.map(({ key, align, show }, i) => {
                  const cell = show ? show(row) : String(row[key] ?? '–')
                  return i === 0 ? (
                    <th key={key} scope="row" data-align={align}>
                      {cell}
                    </th>
                  ) : (
                    <td key={key} data-align={align}>
                      {cell}
                    </td>
                  )
                })}
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td colSpan={columns.length + Number(picks)} className="glass-table-none">
                  {empty}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </GlassPane>
  )
}
