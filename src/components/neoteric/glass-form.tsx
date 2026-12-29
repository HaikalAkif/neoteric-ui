'use client'

import { useRef, useState, type FormEvent, type ReactNode } from 'react'

import { GlassAction, type GlassActionState } from './glass-action'
import { GlassCheckbox } from './glass-checkbox'
import { GlassInput } from './glass-input'
import { GlassPane, type GlassPaneProps } from './glass-pane'
import { GlassSelect, type GlassOption } from './glass-select'
import { GlassTextarea } from './glass-textarea'

export type GlassFormField = {
  name: string
  label: string
  type?: 'text' | 'email' | 'tel' | 'url' | 'number' | 'textarea' | 'select' | 'checkbox'
  hint?: string
  placeholder?: string
  autoComplete?: string
  required?: boolean
  minLength?: number
  maxLength?: number
  /** For a select. */
  options?: GlassOption[]
  /** What is wrong with a value, or nothing when it is fine. */
  check?: (value: string, all: Record<string, string>) => string | undefined
}
export type GlassFormProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & {
  title: string
  detail?: ReactNode
  fields: GlassFormField[]
  /** What they are filled with at first. A checkbox is `on` or empty. */
  start?: Record<string, string>
  /** Sends it. Give back errors by the name of a field to show them there; a rejected promise says that it failed. */
  onSend: (values: Record<string, string>) => void | Record<string, string> | Promise<void | Record<string, string>>
  /** What the button says, and what it says afterwards. */
  send?: string
  sent?: string
}

/** A form from a list of fields. It says what is wrong beside each one, and goes to the first. */
export function GlassForm({ title, detail, fields, start, onSend, send = 'Send', sent = 'Sent', className = '', ...pane }: GlassFormProps) {
  const form = useRef<HTMLFormElement>(null)
  const [values, setValues] = useState<Record<string, string>>(() => ({ ...Object.fromEntries(fields.map((f) => [f.name, ''])), ...start }))
  const [errors, setErrors] = useState<Record<string, string | undefined>>({})
  const [state, setState] = useState<GlassActionState>('idle')

  const wrong = (f: GlassFormField, all = values) => {
    const value = all[f.name]
    if (f.required && !value.trim()) return f.type === 'checkbox' ? 'This is needed to go on' : f.type === 'select' ? 'Choose one' : 'Fill this in'
    if (!value) return
    // The browser knows what an address looks like, and says it in the visitor's language.
    const input = form.current!.elements.namedItem(f.name)
    if ((input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement) && input.type !== 'hidden' && !input.validity.valid) return input.validationMessage
    if (f.minLength && value.length < f.minLength) return `At least ${f.minLength} characters`
    return f.check?.(value, all)
  }
  const set = (f: GlassFormField, value: string) => {
    const all = { ...values, [f.name]: value }
    setValues(all)
    if (state !== 'busy') setState('idle')
    // An error goes as soon as it is put right, but none comes up while someone still types.
    if (errors[f.name]) queueMicrotask(() => setErrors((now) => ({ ...now, [f.name]: wrong(f, all) })))
  }
  const point = (found: Record<string, string | undefined>) => {
    const first = fields.find((f) => found[f.name])
    if (first) requestAnimationFrame(() => form.current?.querySelector<HTMLElement>(`[data-field="${CSS.escape(first.name)}"] :is(input:not([type="hidden"]), textarea, button)`)?.focus())
    return !!first
  }
  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (state === 'busy') return
    const found = Object.fromEntries(fields.map((f) => [f.name, wrong(f)]))
    setErrors(found)
    if (point(found)) return
    setState('busy')
    try {
      const back = await onSend(values)
      if (back && Object.values(back).some(Boolean)) {
        setErrors(back)
        setState('idle')
        point(back)
      } else setState('done')
    } catch {
      setState('failed')
    }
  }
  const count = Object.values(errors).filter(Boolean).length
  return (
    <GlassPane radius={26} {...pane} className={`glass-form ${className}`}>
      <form ref={form} noValidate aria-label={title} onSubmit={onSubmit}>
        <h2>{title}</h2>
        {detail && <p>{detail}</p>}
        {fields.map((f) => {
          const shared = { label: f.required ? f.label : `${f.label} (optional)`, hint: f.hint, error: errors[f.name] }
          const typed = { ...shared, name: f.name, value: values[f.name], placeholder: f.placeholder, autoComplete: f.autoComplete, required: f.required, maxLength: f.maxLength, onBlur: () => values[f.name] && setErrors((now) => ({ ...now, [f.name]: wrong(f) })) }
          return (
            <div key={f.name} data-field={f.name}>
              {f.type === 'textarea' ? (
                <GlassTextarea {...typed} onChange={(e) => set(f, e.target.value)} />
              ) : f.type === 'select' ? (
                <GlassSelect {...shared} options={f.options ?? []} value={values[f.name] || null} onChange={(v) => set(f, v)} name={f.name} />
              ) : f.type === 'checkbox' ? (
                <GlassCheckbox label={f.label} detail={f.hint} error={errors[f.name]} checked={values[f.name] === 'on'} name={f.name} onChange={(on) => set(f, on ? 'on' : '')} />
              ) : (
                <GlassInput {...typed} type={f.type ?? 'text'} onChange={(e) => set(f, e.target.value)} />
              )}
            </div>
          )
        })}
        <GlassAction type="submit" tone="strong" state={state} busy="Sending" done={sent} failed="Not sent. Try again">
          {send}
        </GlassAction>
        <span role="status" className="glass-unseen">
          {count ? `${count} to put right` : ''}
        </span>
      </form>
    </GlassPane>
  )
}
