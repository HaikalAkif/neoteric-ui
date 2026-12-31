import type { ComponentType } from 'react'

const nameOf = (path: string) => path.split('/').pop()!.slice(0, -'.tsx'.length)
const named = <T>(files: Record<string, T>) => Object.fromEntries(Object.entries(files).map(([path, file]) => [nameOf(path), file]))

export const demos = named(import.meta.glob<{ default: ComponentType }>('./demos/*.tsx'))
/** The file is the code that the docs show. */
export const sources = named(import.meta.glob<string>('./demos/*.tsx', { query: '?raw', import: 'default', eager: true }))

/** Whole pages that the docs show live, above their code. */
export const shows = named(import.meta.glob<{ default: ComponentType }>('./shows/*.tsx'))
export const showSources = named(import.meta.glob<string>('./shows/*.tsx', { query: '?raw', import: 'default', eager: true }))
