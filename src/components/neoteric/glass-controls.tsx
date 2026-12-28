'use client'

import type { CSSProperties, ReactNode } from 'react'

import { GlassPane, type GlassPaneProps } from './glass-pane'

export type ControlToggle = { id: string; label: string; icon: ReactNode; /** Such as the name of the network. */ detail?: string; on: boolean; onChange: (on: boolean) => void }
export type ControlLevel = { id: string; label: string; icon: ReactNode; /** 0 to 100. */ value: number; onChange: (value: number) => void }
export type GlassControlsProps = Pick<GlassPaneProps, 'look' | 'appearance' | 'plain' | 'className' | 'style'> & { label: string; toggles: ControlToggle[]; levels?: ControlLevel[] }

/** A control centre: switches with icons, and levels under them. */
export function GlassControls({ label, toggles, levels = [], className = '', style, ...glass }: GlassControlsProps) {
  return (
    <div role="group" aria-label={label} className={`glass-controls ${className}`} style={style}>
      <GlassPane radius={28} {...glass} className="glass-controls-toggles">
        {toggles.map((t) => (
          <button key={t.id} type="button" role="switch" aria-checked={t.on} aria-label={t.label} onClick={() => t.onChange(!t.on)}>
            <i>{t.icon}</i>
            <span>
              {t.label}
              <small>{t.detail ?? (t.on ? 'On' : 'Off')}</small>
            </span>
          </button>
        ))}
      </GlassPane>
      {levels.map((l) => (
        <GlassPane key={l.id} as="label" radius={24} {...glass} className="glass-controls-level">
          {l.icon}
          <span>{l.label}</span>
          <output>{Math.round(l.value)}%</output>
          <input type="range" min={0} max={100} value={l.value} aria-label={l.label} aria-valuetext={`${Math.round(l.value)}%`} style={{ '--at': l.value / 100 } as CSSProperties} onChange={(e) => l.onChange(Number(e.target.value))} />
        </GlassPane>
      ))}
    </div>
  )
}
