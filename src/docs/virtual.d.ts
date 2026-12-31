// Made by scripts/docs-plugin.ts.
declare module 'virtual:docs-pages' {
  const pages: Omit<import('./site').Page, 'sections'>[]
  export default pages
}
declare module 'virtual:docs-bodies' {
  const bodies: Record<string, () => Promise<{ default: import('./body').Body }>>
  export default bodies
}
