'use client'

import type { ReactNode } from 'react'

import { GlassPane, type GlassPaneProps } from './glass-pane'

const SHAPES = {
  info: 'M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16M10 9v5M10 6v.01',
  success: 'M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16M6.5 10.5l2.5 2.5 4.5-5.5',
  warning: 'M10 2.5 18.5 17h-17zM10 8v4M10 14.5v.01',
  danger: 'M6.7 2h6.6L18 6.7v6.6L13.3 18H6.7L2 13.3V6.7zM7 7l6 6M13 7l-6 6',
}
export type GlassAlertProps = Omit<GlassPaneProps, 'title' | 'children'> & { title: string; kind?: keyof typeof SHAPES; children?: ReactNode; action?: { label: string; onPress: () => void }; /** Adds a button that closes it. */ onClose?: () => void }

/** Something to know about this page, which stays until it is dealt with. */
export function GlassAlert({ title, kind = 'info', children, action, onClose, className = '', ...pane }: GlassAlertProps) {
  return (
    <GlassPane radius={20} role={kind === 'danger' || kind === 'warning' ? 'alert' : 'status'} {...pane} className={`glass-alert ${className}`}>
      <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={SHAPES[kind]} />
      </svg>
      <div>
        <strong>{title}</strong>
        {children && <div>{children}</div>}
        {action && (
          <button type="button" className="glass-toast-action" onClick={action.onPress}>
            {action.label}
          </button>
        )}
      </div>
      {onClose && (
        <button type="button" className="glass-icon-button" aria-label="Dismiss" onClick={onClose}>
          <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
            <path d="m4 4 8 8m0-8-8 8" />
          </svg>
        </button>
      )}
    </GlassPane>
  )
}
