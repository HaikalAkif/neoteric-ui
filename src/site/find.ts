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
  split: 'resizable splitter panels divider resize',
  dock: 'toolbar taskbar bottom navigation bar',
  sidebar: 'side navigation rail nav',
  menu: 'dropdown context actions',
  command: 'palette search spotlight cmdk',
  breadcrumbs: 'path trail',
  pagination: 'pager pages',
  hold: 'hold to delete press and hold long press confirm',
  slide: 'slide to confirm swipe to pay unlock',
  input: 'text field textfield email password',
  textarea: 'text field multiline message comment',
  code: 'otp one time code pin verification 2fa',
  select: 'dropdown picker listbox',
  combobox: 'autocomplete typeahead search dropdown picker',
  checkbox: 'tick check box',
  radio: 'options choice',
  segmented: 'button group toggle group switcher',
  switch: 'toggle on off',
  slider: 'range volume',
  range: 'range slider two thumbs min max price filter',
  dial: 'knob rotary volume thermostat temperature',
  stepper: 'number counter quantity spinner',
  calendar: 'date picker datepicker day month',
  reel: 'wheel picker scroll drum',
  'date-reel': 'date picker time picker datetime wheel birthday',
  color: 'colour picker color picker hex eyedropper swatch',
  drop: 'file upload dropzone drag files attach',
  table: 'data table grid sort rows columns',
  tree: 'tree view folders files explorer',
  sortable: 'drag and drop list reorder sort',
  toast: 'snackbar message notification',
  alert: 'banner callout notice error warning',
  progress: 'loading loader spinner bar ring meter',
  badge: 'tag chip label pill status',
  kanban: 'board drag and drop sortable cards columns trello tasks',
  timeline: 'day view schedule calendar events agenda',
  loupe: 'magnifier magnifying glass zoom image',
  compare: 'before after image slider comparison',
  deck: 'swipe cards tinder stack flashcards',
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
