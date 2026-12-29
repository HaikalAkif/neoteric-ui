import type { View } from './site'

/** What each page is made of. A test makes sure that nothing in the registry is missing here, and that each is really there. */
export const SHELL = ['header', 'dock', 'command', 'user-menu', 'notifications', 'toast', 'tooltip', 'switcher', 'window', 'breadcrumbs']
export const USES: Record<View, string[]> = {
  home: ['pane', 'badge', 'button', 'combobox', 'popover', 'quantity', 'dates', 'coverflow', 'hover', 'gauge', 'countdown', 'alert', 'loupe', 'compare', 'carousel', 'rating', 'tilt', 'avatars', 'accordion', 'chat'],
  stays: ['search', 'chips', 'segmented', 'menu', 'picks', 'histogram', 'range', 'checkbox', 'drawer', 'select', 'pagination', 'table', 'context', 'skeleton', 'expand', 'reactions', 'deck'],
  book: ['steps', 'options', 'stepper', 'form', 'color', 'radio', 'ruler', 'drop', 'switch', 'dialog', 'money', 'input', 'code', 'password', 'signature', 'slide', 'ticket', 'action'],
  trip: ['edit', 'checklist', 'activity', 'tabs', 'calendar', 'timeline', 'sortable', 'kanban', 'tags', 'swipe', 'donut', 'usage', 'tree-table', 'wallet', 'tree', 'toolbar', 'confirm', 'split', 'textarea', 'stack', 'hold', 'bloom'],
  room: ['controls', 'dial', 'slider', 'reel', 'date-reel', 'player', 'progress'],
  crew: ['sidebar', 'metric', 'line', 'bars', 'rings', 'heatmap'],
}
export const COUNT = new Set([...SHELL, ...Object.values(USES).flat()]).size
