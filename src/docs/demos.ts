import type { ComponentType } from 'react'

const nameOf = (path: string) => path.split('/').pop()!.slice(0, -'.tsx'.length)
const named = <T>(files: Record<string, T>) => Object.fromEntries(Object.entries(files).map(([path, file]) => [nameOf(path), file]))

export const demos = named(import.meta.glob<{ default: ComponentType }>('./demos/*.tsx'))

/** Whole pages that the docs show live, above their code. */
export const shows = named(import.meta.glob<{ default: ComponentType }>('./shows/*.tsx'))
