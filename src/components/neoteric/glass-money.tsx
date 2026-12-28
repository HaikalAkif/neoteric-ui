'use client'

import { useLayoutEffect, useMemo, useRef, useState } from 'react'

import { GlassInput, type GlassInputProps } from './glass-input'

export type GlassMoneyProps = Omit<GlassInputProps, 'value' | 'onChange' | 'start' | 'type' | 'min' | 'max'> & {
  /** Null while there is nothing in it. */
  value: number | null
  onChange: (value: number | null) => void
  /** Such as `MYR`. It sets the sign and how many digits follow the point. */
  currency?: string
  locale?: string
}

/** An amount of money. It is grouped while it is typed, and the cursor stays where it was. */
export function GlassMoney({ value, onChange, currency = 'MYR', locale, name, onBlur, ...rest }: GlassMoneyProps) {
  const input = useRef<HTMLInputElement>(null)
  const caret = useRef<number | null>(null)
  const [typed, setTyped] = useState<string | null>(null)
  const f = useMemo(() => {
    const money = new Intl.NumberFormat(locale, { style: 'currency', currency, currencyDisplay: 'narrowSymbol' })
    const places = money.resolvedOptions().maximumFractionDigits ?? 2
    const parts = new Intl.NumberFormat(locale, { minimumFractionDigits: 1 }).formatToParts(12345.6)
    return {
      places,
      sign: money.formatToParts(1).find((p) => p.type === 'currency')!.value,
      point: parts.find((p) => p.type === 'decimal')!.value,
      group: new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }),
      full: new Intl.NumberFormat(locale, { minimumFractionDigits: places, maximumFractionDigits: places }),
      called: new Intl.DisplayNames(locale ? [locale] : undefined, { type: 'currency' }).of(currency),
    }
  }, [currency, locale])

  /** Digits and one point, from whatever was typed or pasted. */
  const clean = (text: string) => {
    const [whole, ...rest] = [...text].filter((c) => /\d/.test(c) || c === f.point).join('').split(f.point)
    return { whole: whole.replace(/^0+(?=\d)/, '').slice(0, 13), cents: rest.length && f.places ? rest.join('').slice(0, f.places) : null }
  }
  const show = ({ whole, cents }: ReturnType<typeof clean>) => (whole ? f.group.format(Number(whole)) : cents !== null ? '0' : '') + (cents !== null ? f.point + cents : '')
  const text = typed ?? (value === null ? '' : f.full.format(value))

  useLayoutEffect(() => {
    if (caret.current === null) return
    // As many signs that count stand before the cursor as did before.
    let at = 0
    for (let left = caret.current; left > 0 && at < text.length; at++) if (/\d/.test(text[at]) || text[at] === f.point) left--
    input.current!.setSelectionRange(at, at)
    caret.current = null
  }, [text])

  return (
    <>
      <GlassInput
        {...rest}
        ref={input}
        inputMode="decimal"
        autoComplete="off"
        value={text}
        aria-description={f.called}
        start={f.sign}
        onChange={(e) => {
          const before = e.target.value.slice(0, e.target.selectionStart ?? undefined)
          const parts = clean(e.target.value)
          const next = show(parts)
          caret.current = [...before].filter((c) => /\d/.test(c) || c === f.point).length
          setTyped(next)
          onChange(next ? Number(`${parts.whole || 0}.${parts.cents || 0}`) : null)
        }}
        onBlur={(e) => {
          setTyped(null)
          onBlur?.(e)
        }}
      />
      {name && <input type="hidden" name={name} value={value ?? ''} />}
    </>
  )
}
