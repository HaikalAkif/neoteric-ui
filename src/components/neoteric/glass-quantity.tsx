'use client'

import { useContext, useRef } from 'react'

import { GlassPane, InPane, type GlassPaneProps } from './glass-pane'
import { Roll } from './roll'
import { useFit } from './use-fit'

export type GlassQuantityProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  /** On the button while there is none, such as “Add”. */
  label: string
  /** What is counted, for screen readers. */
  name: string
  value: number
  onChange: (value: number) => void
  max?: number
  disabled?: boolean
}

/** A button that adds one, and grows into less and more around the number. The plus stays under the finger. */
export function GlassQuantity({ label, name, value, onChange, max = 99, disabled, className = '', style, ...glass }: GlassQuantityProps) {
  const inside = useContext(InPane)
  const root = useRef<HTMLElement>(null)
  const plus = useRef<HTMLButtonElement>(null)
  const some = value > 0
  useFit(root, () => `${some} ${some ? String(value).length : label}`)
  const less = () => {
    // The button that was pressed goes away with the last one.
    if (value === 1) plus.current!.focus()
    onChange(value - 1)
  }
  const face = (
    <>
      {some && (
        <>
          <button type="button" aria-label={value === 1 ? `Remove ${name}` : `One less ${name}`} disabled={disabled} onClick={less}>
            <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={value === 1 ? 'M4 6h12M8 6V4h4v2M5.500 6l.7 10h7.600l.7-10' : 'M4.500 10h11'} />
            </svg>
          </button>
          <output aria-label={name}>
            <Roll>{String(value)}</Roll>
          </output>
        </>
      )}
      <button ref={plus} type="button" data-more={some ? undefined : ''} aria-label={some ? `One more ${name}` : `${label}: ${name}`} aria-disabled={value >= max || undefined} disabled={disabled} onClick={() => value < max && onChange(value + 1)}>
        {!some && <span>{label}</span>}
        <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M4.500 10h11M10 4.500v11" />
        </svg>
      </button>
    </>
  )
  const props = { ref: root as never, role: 'group', 'aria-label': name, className: `glass-quantity ${className}`, style }
  return inside ? (
    <div {...props}>{face}</div>
  ) : (
    <GlassPane radius={24} {...glass} {...props}>
      {face}
    </GlassPane>
  )
}
