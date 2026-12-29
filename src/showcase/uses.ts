import type { View } from './site'

/** What each page is made of. A test makes sure that nothing in the registry is missing here, and that each is really there. */
export const SHELL = ['header', 'command', 'tooltip', 'user-menu', 'notifications', 'switcher', 'toast']
export const USES: Record<View, string[]> = {
  today: ['button', 'pane', 'badge', 'countdown', 'alert', 'hover', 'carousel', 'avatars', 'popover', 'compare', 'accordion', 'chat', 'tabs', 'tilt', 'ruler'],
  works: ['search', 'segmented', 'chips', 'drawer', 'picks', 'histogram', 'checkbox', 'select', 'pagination', 'table', 'context', 'skeleton', 'menu', 'coverflow'],
  work: ['breadcrumbs', 'dock', 'loupe', 'player', 'color', 'slider', 'options', 'radio', 'quantity', 'action', 'expand', 'tags', 'bloom'],
  tickets: ['steps', 'calendar', 'reel', 'stepper', 'combobox', 'switch', 'drop', 'form', 'password', 'money', 'code', 'input', 'slide', 'dialog', 'ticket', 'confirm'],
  visit: ['edit', 'sortable', 'timeline', 'date-reel', 'deck', 'checklist', 'tree', 'progress', 'wallet', 'stack', 'hold', 'rating', 'toolbar', 'split', 'textarea', 'reactions', 'swipe'],
  desk: ['sidebar', 'metric', 'line', 'bars', 'heatmap', 'donut', 'activity', 'gauge', 'dial', 'controls', 'range', 'kanban', 'window', 'signature', 'dates', 'tree-table', 'usage', 'rings'],
}
export const COUNT = new Set([...SHELL, ...Object.values(USES).flat()]).size
