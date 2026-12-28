import { GROUPS, pages, type Group, type Page } from '../docs/content'

/** Other names that people look for. */
const ALSO: Record<string, string> = {
  pane: 'card panel surface box',
  window: 'draggable panel floating',
  dialog: 'modal alert confirm popup',
  drawer: 'sheet bottom sheet side panel offcanvas modal',
  popover: 'popup flyout dropdown',
  tooltip: 'hint hover title',
  accordion: 'faq collapse disclosure expand details',
  dock: 'toolbar taskbar bottom navigation bar',
  sidebar: 'side navigation rail nav',
  menu: 'dropdown context actions',
  command: 'palette search spotlight cmdk',
  breadcrumbs: 'path trail',
  pagination: 'pager pages',
  hold: 'hold to delete press and hold long press confirm',
  input: 'text field textfield email password',
  textarea: 'text field multiline message comment',
  select: 'dropdown picker listbox',
  combobox: 'autocomplete typeahead search dropdown picker',
  checkbox: 'tick check box',
  radio: 'options choice',
  segmented: 'button group toggle group switcher',
  switch: 'toggle on off',
  slider: 'range volume',
  stepper: 'number counter quantity spinner',
  calendar: 'date picker datepicker day month',
  reel: 'wheel picker scroll drum',
  'date-reel': 'date picker time picker datetime wheel birthday',
  toast: 'snackbar message notification',
  alert: 'banner callout notice error warning',
  progress: 'loading loader spinner bar ring meter',
  badge: 'tag chip label pill status',
  kanban: 'board drag and drop sortable cards columns trello tasks',
  player: 'music audio media sound',
  controls: 'control center control centre quick settings toggles',
  notifications: 'stack inbox alerts',
  switcher: 'app switcher alt tab cmd tab',
}

/** Pages by group that have every word of `query` in their title, kind, summary or other names. Those with it in the title come first. */
export function find(query: string, all: Page[] = pages): [Group, Page[]][] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const has = (text: string) => words.every((word) => text.toLowerCase().includes(word))
  const fits = all.filter((page) => has(`${page.title} ${page.group} ${page.summary} ${ALSO[page.item?.slice('glass-'.length) ?? ''] ?? ''}`))
  return GROUPS.map((group): [Group, Page[]] => [group, fits.filter((page) => page.group === group).sort((a, b) => Number(has(b.title)) - Number(has(a.title)))]).filter(([, list]) => list.length > 0)
}
