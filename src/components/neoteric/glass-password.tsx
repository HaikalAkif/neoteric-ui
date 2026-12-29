'use client'

import { useState, type KeyboardEvent } from 'react'

import { GlassInput, type GlassInputProps } from './glass-input'

export type GlassPasswordRule = { label: string; test: (value: string) => boolean }
export type GlassPasswordProps = Omit<GlassInputProps, 'value' | 'onChange' | 'type' | 'end' | 'below'> & {
  value: string
  onChange: (value: string) => void
  /** What a new one must have. Each is ticked off while it is typed. */
  rules?: GlassPasswordRule[]
}

/** A password that can be looked at, with its rules under it, and a word when Caps Lock is on. */
export function GlassPassword({ value, onChange, rules, hint, autoComplete = rules ? 'new-password' : 'current-password', ...rest }: GlassPasswordProps) {
  const [seen, setSeen] = useState(false)
  const [caps, setCaps] = useState(false)
  const met = rules?.map((rule) => rule.test(value))
  const watch = (e: KeyboardEvent<HTMLInputElement>) => setCaps(e.getModifierState('CapsLock'))
  return (
    <GlassInput
      {...rest}
      type={seen ? 'text' : 'password'}
      value={value}
      autoComplete={autoComplete}
      autoCapitalize="none"
      spellCheck={false}
      hint={caps ? 'Caps Lock is on' : hint}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        watch(e)
        rest.onKeyDown?.(e)
      }}
      onKeyUp={(e) => {
        watch(e)
        rest.onKeyUp?.(e)
      }}
      onBlur={(e) => {
        setCaps(false)
        rest.onBlur?.(e)
      }}
      end={
        <button type="button" className="glass-icon-button" aria-label="Show the password" aria-pressed={seen} onClick={() => setSeen(!seen)}>
          <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M2 10s3-5.5 8-5.5S18 10 18 10s-3 5.5-8 5.5S2 10 2 10Zm8-2.3a2.300 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6Z" />
            {!seen && <path d="M3.500 16.5 16.5 3.5" />}
          </svg>
        </button>
      }
      below={
        rules && (
          <>
            <div className="glass-password-bar" aria-hidden="true">
              {rules.map((_, i) => (
                <i key={i} data-on={i < met!.filter(Boolean).length ? '' : undefined} />
              ))}
            </div>
            <ul role="list" className="glass-password-rules">
              {rules.map((rule, i) => (
                <li key={rule.label} data-met={met![i] ? '' : undefined}>
                  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={met![i] ? 'm3 8.5 3.5 3.5L13 5' : 'M8 3.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z'} />
                  </svg>
                  {rule.label}
                  <span className="glass-unseen">{met![i] ? ', done' : ', still to do'}</span>
                </li>
              ))}
            </ul>
          </>
        )
      }
    />
  )
}
