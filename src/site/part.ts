import type { ComponentType } from 'react'

import { demos } from '../docs/demos'

/** The demos that have arrived. Not `lazy`: React holds back what a Suspense shows for 300 ms, and that wait was longer than the loading. */
export const parts: Record<string, ComponentType> = {}

export const loadPart = async (name: string) => {
  parts[name] ??= (await demos[name]()).default
}

declare global {
  interface Window {
    /** On a preview: puts another component in place of this one, without loading a page. */
    showPreview?: (name: string) => void
  }
}
