'use client'

import { useCallback, useContext, useRef, useState, type ComponentProps } from 'react'

import { GlassPane, InPane, type GlassPaneProps } from './glass-pane'
import { useFit } from './use-fit'

export type GlassButtonProps = ComponentProps<'button'> & Pick<GlassPaneProps, 'look' | 'appearance' | 'radius' | 'plain'> & {
    /** `strong` fills it, for the one main action of a place. `danger` is red, for what cannot be undone. */
    tone?: 'strong' | 'danger'
  }

/** A button of glass that lights up under the pointer. Inside a pane it is an outline on that pane's glass. */
export function GlassButton({ look, appearance, radius = 24, plain, tone, className = '', children, ref, ...rest }: GlassButtonProps) {
  const inside = useContext(InPane)
  const [face, setFace] = useState<HTMLElement | null>(null)
  const [hot, setHot] = useState(false)
  const box = useRef<HTMLButtonElement>(null)
  const hold = useCallback(
    (el: HTMLButtonElement | null) => {
      box.current = el
      if (typeof ref === 'function') return ref(el)
      if (ref) ref.current = el
    },
    [ref],
  )
  // Its width follows its words on a spring. One with several states says which one it is in.
  useFit(box, () => (inside ? '' : `${box.current!.dataset.state ?? ''} ${box.current!.textContent}`))
  // Off, but still in reach of the keyboard. A button that works only waits.
  const off = rest.disabled || (!!rest['aria-disabled'] && !rest['aria-busy'])
  if (inside)
    return (
      <button type="button" {...rest} ref={hold} data-tone={tone} className={`glass-button ${className}`}>
        {children}
      </button>
    )
  return (
    <GlassPane
      {...({ type: 'button', ...rest, ref: hold } as object)}
      as="button"
      {...{ look, appearance, radius, plain }}
      data-tone={tone}
      className={`glass-press ${className}`}
      lensOn={hot && !off ? face : null}
      lensRadius={radius - 4}
      onPointerEnter={() => setHot(true)}
      onPointerLeave={() => setHot(false)}
      onFocus={() => setHot(true)}
      onBlur={() => setHot(false)}
    >
      <span ref={setFace} className="glass-press-face" data-lens-on={hot && !off ? '' : undefined} style={{ borderRadius: `calc(${Math.max(0, radius - 4)}px * var(--glass-corners, 1))` }} />
      <span className="glass-press-text">{children}</span>
    </GlassPane>
  )
}
