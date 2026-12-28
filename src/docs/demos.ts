import type { ComponentType } from 'react'

const nameOf = (path: string) => path.slice('./demos/'.length, -'.tsx'.length)
const named = <T>(files: Record<string, T>) => Object.fromEntries(Object.entries(files).map(([path, file]) => [nameOf(path), file]))

export const demos = named(import.meta.glob<{ default: ComponentType }>('./demos/*.tsx'))
/** The file is the code that the docs show. */
export const sources = named(import.meta.glob<string>('./demos/*.tsx', { query: '?raw', import: 'default', eager: true }))
