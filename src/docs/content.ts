// Everything the docs say. The pages, their Markdown copies and llms.txt are all made from this file.
// Text may use `code` and [links](/docs).

export type Block =
  | string
  | { list: string[] }
  | { code: string; file?: string }
  /** A command that downloads a tool and runs it, shown for each package manager. */
  | { run: string }
  | { changes: [kind: 'New' | 'Improved' | 'Fixed', text: string][] }
  | { props: [name: string, type: string, what: string][] }
  | { keys: [keys: string, does: string][] }

/** The order of the lists in the docs. The five in the middle hold the components. */
export const KINDS = {
  Surfaces: 'What everything else sits on, or opens in.',
  Navigation: 'Getting from one place to another.',
  Forms: 'What people press, type and choose.',
  Data: 'What there is, to look through and put in order.',
  Feedback: 'What the app says back.',
  Showpieces: 'Whole pieces of a desktop, ready to use.',
}
export type Kind = keyof typeof KINDS
export type Group = 'Start' | Kind | 'More'
export const GROUPS = ['Start', ...Object.keys(KINDS), 'More'] as Group[]

export type Page = {
  path: string
  title: string
  summary: string
  /** The description in search results: up to about 155 characters. */
  about: string
  group: Group
  badge?: 'New' | 'Updated'
  /** A file in demos/ to show at the top. */
  demo?: string
  /** What the shadcn CLI installs. */
  item?: string
  sections: { title: string; body: Block[] }[]
}

export const SITE = 'https://neoteric-ui.haikalakif.com'
/** Off hides the install commands and the links to the repository, for when it is private. */
export const RELEASED: boolean = true
export const REPO = 'https://github.com/HaikalAkif/neoteric-ui'
export const slug = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-')
export const addCommand = (item: string) => `shadcn@latest add HaikalAkif/neoteric-ui/${item}`
export const RUNNERS = { npm: 'npx', pnpm: 'pnpm dlx', yarn: 'yarn dlx', bun: 'bunx --bun' }

const SCENE = `'use client'

import { GlassPane } from '@/components/neoteric/glass-pane'
import { GlassScene } from '@/components/neoteric/glass-scene'

const paint = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
  const sky = ctx.createLinearGradient(0, 0, width, height)
  sky.addColorStop(0, '#0b1d2a')
  sky.addColorStop(1, '#d8643a')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, width, height)
}

export default function Page() {
  return (
    <GlassScene paint={paint} style={{ minHeight: '100vh', padding: 48 }}>
      <GlassPane style={{ padding: 24 }}>Hello from behind the glass</GlassPane>
    </GlassScene>
  )
}`

const PANE_PROPS = 'It also takes the props of [Glass Pane](/docs/glass-pane), such as `look`, `appearance` and `radius`.'
const FALLBACK = 'Without WebGL2 the pane is drawn with CSS: blur, tint and a line of light, and no bending. Nothing else changes.'

const INSTALL: Page['sections'] = [
  {
    title: 'With shadcn',
    body: [
      'In a project that already uses shadcn:',
      { run: addCommand('glass-dock') },
      'The files go to `components/neoteric`. The glass engine comes along the first time.',
    ],
  },
  {
    title: 'Without shadcn',
    body: [
      'The components do not need Tailwind or a `components.json`. This copies all of them into any React project:',
      { run: 'degit HaikalAkif/neoteric-ui/src/components/neoteric src/components/neoteric' },
      'The examples import from `@/`. If your project has no such alias, use a relative path instead.',
    ],
  },
]

const LICENCE: Page['sections'][number] = {
    title: 'Licence',
    body: [
      `Neoteric UI is [MIT](${REPO}/blob/main/LICENSE). The glass is ported from other MIT projects, and their notices are in \`engine/THIRD-PARTY-NOTICES.md\`. Keep that file with the engine.`,
    ],
  }

export const pages: Page[] = [
  {
    path: '/docs',
    title: 'Introduction',
    summary: 'Glass surfaces for React that bend what is behind them.',
    about: 'What Neoteric UI is: large glass surfaces for React, drawn with WebGL2, that bend the backdrop at the rim and keep the text on them readable.',
    group: 'Start',
    sections: [
      {
        title: 'What it is',
        body: [
          'Neoteric UI is a set of glass surfaces: panes, docks, windows, dialogs and the controls that go on them. They are clear in the middle and bend the backdrop at the rim, and a lens inside them glides to what is selected.',
          RELEASED ? 'You copy the source into your project and own it. The components need React 19 and nothing else.' : 'You will copy the source into your project and own it. The components need React 19 and nothing else.',
          RELEASED ? 'It is in development. Names and props can still change.' : 'It is in development and not released yet. The previews in these docs are live, and names and props can still change.',
        ],
      },
      {
        title: 'The one rule',
        body: [
          'A web page cannot read the pixels behind an element. So glass here bends a backdrop that you give it, in a [scene or a stage](/docs/scenes). It does not bend other page content, such as text that scrolls below it.',
          'It suits full-screen apps, dashboards, launchers and landing pages with a picture behind them. For a pane over a long article, plain CSS blur is the better tool.',
        ],
      },
      {
        title: 'What you can count on',
        body: [
          {
            list: [
              'Text stays readable: each pane measures the colours behind it and adds just enough dark or light. It aims above 4.5:1.',
              'Nothing is drawn while nothing moves.',
              'Every component works from the keyboard and respects the reduced motion setting.',
              'Without WebGL2 you get plain CSS glass.',
            ],
          },
        ],
      },
      { title: 'Next', body: [RELEASED ? '[Install a component](/docs/installation), or try your own picture in the [glass lab](/lab).' : 'Look at the [components](/docs/glass-pane), or try your own picture in the [glass lab](/lab).'] },
    ],
  },
  {
    path: '/docs/installation',
    title: 'Installation',
    summary: RELEASED ? 'One command per component. The files land in your project.' : 'It opens with the first release. Here is how it will work.',
    about: 'How Neoteric UI gets into a React project, with or without shadcn and Tailwind, and how to put the first glass pane on a page.',
    group: 'Start',
    sections: [
      ...(RELEASED ? INSTALL : [{ title: 'Not released yet', body: ['The source is private while the first set of components is being made. When it opens, one shadcn command will add a component to your project, and one copy command will do the same for projects without shadcn. The components do not need Tailwind.'] }]),
      {
        title: 'First pane',
        body: ['Glass needs a scene around it. The scene paints the backdrop, and every pane inside bends it.', { code: SCENE, file: 'page.tsx' }],
      },
      ...(RELEASED ? [LICENCE] : []),
    ],
  },
  {
    path: '/docs/material',
    title: 'Material',
    summary: 'Four knobs, a dark and a light glass, and text you can read.',
    about: 'The four knobs of the glass: frost, tint, refraction and saturation. Plus dark and light glass, and how text on it is kept readable.',
    group: 'Start',
    sections: [
      {
        title: 'The four knobs',
        body: [
          'Every component takes a `look`, and a `GlassScene` can give one to all of them. Each value runs from 0 to 100. Try them in the [glass lab](/lab), which can copy the settings for you.',
          {
            props: [
              ['frost', '52', 'Blur of the backdrop. 0 is clear.'],
              ['tint', '50', 'How much of the theme’s tone lies over the backdrop.'],
              ['refraction', '67', 'Thickness of the rim. 0 bends nothing.'],
              ['saturation', '62', '0 keeps the backdrop’s own colours, 100 makes them three times as strong.'],
            ],
          },
          { code: `<GlassDock look={{ frost: 30, tint: 50, refraction: 80, saturation: 62 }} label="Places" items={items} />` },
        ],
      },
      {
        title: 'Dark and light',
        body: ['Set `appearance` to `dark` or `light`, on one component or on the whole `GlassScene`. Dark glass has white text and light glass has black text.', 'Inside a pane, use `var(--glass-ink)` for text, `var(--glass-ink-soft)` for quieter text and `var(--glass-line)` for lines, so they follow the appearance.'],
      },
      {
        title: 'Readable text',
        body: [
          'A pane reads the colours behind it and adds the least dark or light that its text needs. A dark pane over a bright picture will look darker than the same pane at night.',
          'Set `readable={false}` only for panes without text. Use `onReading` to see the contrast that was reached.',
        ],
      },
    ],
  },
  {
    path: '/docs/scenes',
    title: 'Scenes and stages',
    summary: 'The backdrop that the glass bends: a still one, or a living one.',
    about: 'Give the glass something to bend: a still backdrop painted on a 2D canvas, or a moving one painted by a WebGL2 shader.',
    group: 'Start',
    sections: [
      {
        title: 'Which one',
        body: [
          {
            list: [
              '`GlassScene` is for a still backdrop: a picture, a gradient, or anything you can draw on a 2D canvas. Start here.',
              '`GlassStage` is for a backdrop that moves on every frame, painted by a WebGL2 shader. The [landing page](/) uses it.',
            ],
          },
        ],
      },
      { title: 'Scene', body: ['`paint` draws the backdrop. It gets a 2D context and the size in CSS pixels, and runs again when the size changes or when you pass a new function. Keep the function outside the component, or in `useCallback`.', { code: SCENE, file: 'page.tsx' }] },
      {
        title: 'A picture',
        body: [
          'Load the image first, then draw it so that it covers the scene.',
          {
            code: `const photo = (image: ImageBitmap) => (ctx: CanvasRenderingContext2D, w: number, h: number) => {
  const scale = Math.max(w / image.width, h / image.height)
  ctx.drawImage(image, (w - image.width * scale) / 2, (h - image.height * scale) / 2, image.width * scale, image.height * scale)
}`,
          },
        ],
      },
      {
        title: 'Stage',
        body: [
          'A stage draws the backdrop and all its glass in one canvas, so nothing is copied between canvases.',
          {
            props: [
              ['backdrop', 'LiveBackdrop', 'The fragment shader and a function that sets its values for each frame. Keep it the same object.'],
              ['onStage', '(stage: Stage) => void', 'Called when the stage is ready. Return a function to clean up.'],
            ],
          },
          'Panes on a stage must not overlap: the text of the lower one would show through. In a scene they may.',
          ...(RELEASED ? [`There is no short example yet. The [silk on the landing page](${REPO}/blob/main/src/home/silk.ts) is a complete one.`] : []),
        ],
      },
    ],
  },
  {
    path: '/docs/ai',
    title: 'For AI agents',
    summary: 'Plain text docs, a skill and a prompt, so that an assistant uses the real components.',
    about: 'Give a coding agent the Neoteric UI docs as plain text: llms.txt, a Markdown copy of every page, an installable skill and a ready prompt.',
    group: 'Start',
    sections: [
      {
        title: 'Plain text docs',
        body: [
          { list: ['[llms.txt](/llms.txt) lists every page with one line about it.', '[llms-full.txt](/llms-full.txt) holds all the docs in one file.', 'Every docs page has a Markdown copy: add `.md` to its address, as in [/docs/glass-dock.md](/docs/glass-dock.md).'] },
        ],
      },
      { title: 'Skill', body: ['The skill tells an agent which component fits, how to install it, and the rules below. This adds it to the agents you use:', { run: 'skills add HaikalAkif/neoteric-ui' }] },
      {
        title: 'Prompt',
        body: [
          'Or paste this into any assistant:',
          {
            file: 'prompt.txt',
            code: `Use Neoteric UI for the glass in this React app.
Read ${SITE}/llms-full.txt first.
Install each component with the shadcn command on its page.
Do not write your own glass shader, and do not edit the files in components/neoteric/engine.`,
          },
        ],
      },
      {
        title: 'Rules for agents',
        body: [
          {
            list: [
              'Install the files. Never write them again from memory: the look depends on exact numbers in the engine.',
              'Put every pane inside one `GlassScene`. Without a scene it falls back to CSS glass.',
              'Glass bends only the scene’s backdrop. Do not place it over scrolling page text.',
              'Keep `paint` outside the component or in `useCallback`, so the backdrop is not painted again on every render.',
              'Style through props, `className` and `style`. Take text colours from `var(--glass-ink)` and `var(--glass-ink-soft)`.',
              'The text and data in the examples are samples. Write the user’s own.',
            ],
          },
        ],
      },
    ],
  },
  {
    path: '/docs/glass-pane',
    title: 'Glass Pane',
    summary: 'The base surface. Everything else is built on it.',
    about: 'A React glass pane that bends its backdrop at the rim, frosts it in the middle, and adds just enough shade to keep text readable. Live preview and props.',
    group: 'Surfaces',
    demo: 'glass-pane',
    item: 'glass-pane',
    sections: [
      {
        title: 'Use it for',
        body: [{ list: ['Cards, sidebars and panels over a picture.', 'Your own glass components.'] }, 'Not for text over other page content: glass bends only the backdrop of its scene.'],
      },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['as', 'ElementType', 'The element it is. A `div` by default.'],
              ['look', 'Look', 'The [four knobs](/docs/material). Taken from the scene if left out.'],
              ['appearance', `'dark' | 'light'`, 'Taken from the scene if left out, and dark if that has none.'],
              ['radius', 'number', 'Corner radius in pixels. 20 by default.'],
              ['lensOn', 'HTMLElement | null', 'The element inside the pane that the lens sits on. It glides when this changes.'],
              ['lensRadius', 'number', 'Corner radius of the lens. 10 by default.'],
              ['readable', 'boolean', 'Keeps text readable. On by default.'],
              ['plain', 'boolean', 'Uses CSS glass even where WebGL2 works.'],
              ['optics', 'Partial<Optics>', 'Changes to the glass itself, over what `look` gives.'],
              ['present', 'boolean', 'On a stage: false clears the glass away.'],
              ['onReading', '(reading: Reading) => void', 'Told when the contrast of the text changes.'],
            ],
          },
          'All other props go to the element.',
        ],
      },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-window',
    title: 'Glass Window',
    summary: 'A pane with a title that can be moved, and that fits what it holds.',
    about: 'A movable glass window for React that fits what it holds. Drag it, or move it with the arrow keys. Live preview, code and props.',
    group: 'Surfaces',
    demo: 'glass-window',
    item: 'glass-window',
    sections: [
      { title: 'Use it for', body: [{ list: ['Settings and tools that stay open beside the work.', 'Several small tasks at once.'] }, 'Not for a question that must be answered first. That is a dialog.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['title', 'string', 'Shown at the top, and names the window. Required.'],
              ['open', 'boolean', 'Shows the window. Required.'],
              ['onClose', '() => void', 'Runs when the close button is pressed. Required.'],
              ['children', 'ReactNode', 'What the window holds. Its height follows.'],
            ],
          },
          PANE_PROPS,
        ],
      },
      { title: 'Place it', body: ['`className` goes to the outer element, which is the one that moves. Use it to set where the window starts, for example with `position: absolute`. `style` goes to the pane.'] },
      { title: 'Keyboard', body: ['On the move button:', { keys: [['Arrow keys', 'Move the window by 12 pixels.'], ['Shift + arrow keys', 'Move it by 48 pixels.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-dialog',
    title: 'Glass Dialog',
    summary: 'Asks one thing over the whole page, which dims and waits.',
    about: 'A modal glass dialog for React on the native dialog element: focus stays inside, Escape closes it, and the page dims. Live preview, code and props.',
    group: 'Surfaces',
    demo: 'glass-dialog',
    item: 'glass-dialog',
    sections: [
      { title: 'Use it for', body: [{ list: ['A question that must be answered first.', 'A short form.'] }, 'Not for news that needs no answer. Use a [toast](/docs/glass-toast).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['open', 'boolean', 'Shows the dialog. Required.'],
              ['onClose', '() => void', 'Runs on Escape and on a press outside. Required.'],
              ['title', 'string', 'The question. Required.'],
              ['description', 'ReactNode', 'A line that explains it.'],
              ['children', 'ReactNode', 'The answers, in a row.'],
            ],
          },
          PANE_PROPS,
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Moves between the answers.'], ['Escape', 'Closes the dialog.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-drawer',
    title: 'Glass Drawer',
    summary: 'A tall pane that comes in from a side of the page, which dims and waits.',
    about: 'A glass drawer and bottom sheet for React on the native dialog element. The focus stays inside and Escape closes it. Live preview, code and props.',
    group: 'Surfaces',
    demo: 'glass-drawer',
    item: 'glass-drawer',
    sections: [
      { title: 'Use it for', body: [{ list: ['Settings or details that need more room than a popover.', 'A sheet from below on a phone, with `side="bottom"`.'] }, 'Not for one short question. Use a [dialog](/docs/glass-dialog).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['open', 'boolean', 'Shows the drawer. Required.'],
              ['onClose', '() => void', 'Runs on Escape, on the close button and on a press outside. Required.'],
              ['title', 'string', 'What it is about. Required.'],
              ['side', "'left' | 'right' | 'bottom'", 'Where it comes from. `right` by default.'],
              ['children', 'ReactNode', 'What it holds. It scrolls when there is too much of it.'],
            ],
          },
          PANE_PROPS,
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Moves through what it holds.'], ['Escape', 'Closes it.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-popover',
    title: 'Glass Popover',
    summary: 'A button that opens a small pane beside it. The page stays usable.',
    about: 'A glass popover for React that holds controls or a short form, keeps itself on the screen and gives the focus back. Live preview, code and props.',
    group: 'Surfaces',
    demo: 'glass-popover',
    item: 'glass-popover',
    sections: [
      { title: 'Use it for', body: [{ list: ['A few settings for one thing.', 'A short form that belongs to a button.'] }, 'Not for a question that must be answered. Use a [dialog](/docs/glass-dialog).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'ReactNode', 'What the button says. Required.'],
              ['title', 'string', 'The title of the pane. Required.'],
              ['children', 'ReactNode | (close) => ReactNode', 'What it holds. A function is given a way to close it.'],
              ['align', "'start' | 'end'", 'The side of the button that the pane lines up with. `start` by default.'],
              ['width', 'number', 'In pixels. 280 by default, and never wider than the screen.'],
            ],
          },
          'It also takes the props of [Glass Button](/docs/glass-button).',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Enter or Space', 'Opens the pane and goes to its first control.'], ['Tab', 'Moves through it. Leaving it closes it.'], ['Escape', 'Closes it and goes back to the button.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-tooltip',
    title: 'Glass Tooltip',
    summary: 'A few words about a control, for the pointer and for the keyboard.',
    about: 'A glass tooltip for React that opens on hover and on keyboard focus, stays on the screen and closes with Escape. Live preview, code and props.',
    group: 'Surfaces',
    demo: 'glass-tooltip',
    item: 'glass-tooltip',
    sections: [
      { title: 'Use it for', body: [{ list: ['Saying what an icon does.', 'A short fact about a button.'] }, 'Not for anything that people must read: a touch screen does not show it.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['text', 'string', 'The words. Required.'],
              ['children', 'ReactElement', 'One element that can take the focus. Required.'],
              ['side', "'top' | 'bottom'", 'It goes to the other side if there is no room. `top` by default.'],
              ['delay', 'number', 'How long the pointer must rest first, in ms. 400 by default.'],
            ],
          },
          'It also takes `look` and `appearance`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Shows it when the focus arrives, and hides it when the focus leaves.'], ['Escape', 'Hides it.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-accordion',
    title: 'Glass Accordion',
    summary: 'Questions and their answers. One is open at a time.',
    about: 'A glass accordion for React with smooth heights, real headings and hidden answers that the keyboard skips. Live preview, code and props.',
    group: 'Surfaces',
    demo: 'glass-accordion',
    item: 'glass-accordion',
    sections: [
      { title: 'Use it for', body: [{ list: ['Common questions.', 'Settings that few people change.'] }, 'Not for something everyone must read. Leave that open on the page.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['items', 'GlassFold[]', 'Each has an `id`, a `title` and a `body`. Required.'],
              ['open', 'string[]', 'The ids that are open at the start. None by default.'],
              ['several', 'boolean', 'Lets more than one stay open. Off by default.'],
              ['heading', "'h2' | 'h3' | 'h4'", 'The level that fits your page. `h3` by default.'],
            ],
          },
          PANE_PROPS,
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Moves through the questions.'], ['Enter or Space', 'Opens or closes one.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-split',
    title: 'Glass Split',
    badge: 'New',
    summary: 'Two panes that share their room, with a handle to move the border.',
    about: 'Resizable split panes for React with a drag handle, arrow keys, limits and double click to reset, in glass. Live preview, code and props.',
    group: 'Surfaces',
    demo: 'glass-split',
    item: 'glass-split',
    sections: [
      { title: 'Use it for', body: [{ list: ['A list beside what is open.', 'Notes beside a map.'] }, 'Not on a phone, where two panes get too narrow. Stack them there.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['children', '[ReactNode, ReactNode]', 'Exactly two. Each gets a pane. Required.'],
              ['label', 'string', 'Names the handle for screen readers. `Resize` by default.'],
              ['start', 'number', 'The share of the first pane, in percent. 50 by default.'],
              ['min, max', 'number', 'How small and how large the first pane may get. 20 and 80 by default.'],
              ['stacked', 'boolean', 'One above the other. Give it a height.'],
            ],
          },
          'It also takes `look`, `appearance`, `radius` and `plain`. All other props go to the outer element.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['← →', 'Move the border, or ↑ ↓ when stacked.'], ['Home, End', 'Go to the smallest or the largest.'], ['Enter', 'Puts it back where it started.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-dock',
    title: 'Glass Dock',
    summary: 'A row of an app’s main places. A lens rests on the open one.',
    about: 'A React dock in refracting glass, with a lens that glides to the open place and follows the pointer and the keyboard. Live preview, code and props.',
    group: 'Navigation',
    demo: 'glass-dock',
    item: 'glass-dock',
    sections: [
      { title: 'Use it for', body: [{ list: ['Three to six main places or tools.', 'Actions that must stay in reach.'] }, 'Not for long lists of links. Use a sidebar.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names the dock for screen readers. Required.'],
              ['items', 'DockItem[]', 'The buttons, in order. Required.'],
            ],
          },
          'Each item:',
          {
            props: [
              ['id', 'string', 'Unique in the dock.'],
              ['label', 'string', 'The button’s text.'],
              ['icon', 'ReactNode', 'Shown before the text. Pass `null` for none.'],
              ['hint', 'string', 'Shown after the text, such as a shortcut.'],
              ['active', 'boolean', 'The place is open. The lens rests here.'],
              ['onPress', '() => void', 'Runs on press.'],
            ],
          },
          PANE_PROPS,
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Moves to the next button. The lens follows.'], ['Enter or Space', 'Presses it.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-sidebar',
    title: 'Glass Sidebar',
    summary: 'The places of an app in a column that folds to icons.',
    about: 'A glass sidebar for React with groups, counts, links and a folded state. The lens rests on the open place. Live preview, code and props.',
    group: 'Navigation',
    demo: 'glass-sidebar',
    item: 'glass-sidebar',
    sections: [
      { title: 'Use it for', body: [{ list: ['Apps with more places than a dock can hold.', 'Places in groups, such as folders or albums.'] }, 'Not for three to six places. Use a [dock](/docs/glass-dock).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names the navigation for screen readers. Required.'],
              ['groups', '{ title?, items }[]', 'Each item has an `id` and a `label`, and may have an `icon`, a `hint` and an `href`. Required.'],
              ['active', 'string', 'The id of the open place. Required.'],
              ['onSelect', '(id: string) => void', 'Runs when a place is pressed.'],
              ['collapsed', 'boolean', 'Shows only the icons. Off by default.'],
              ['onCollapse', '(collapsed: boolean) => void', 'Adds the button that folds it.'],
            ],
          },
          PANE_PROPS,
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Moves through the places.'], ['Enter or Space', 'Opens a place.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-tabs',
    title: 'Glass Tabs',
    summary: 'Views of one thing in a single pane. The lens glides to the open one.',
    about: 'Glass tabs for React: one pane, a lens that glides to the open tab, arrow key support and ARIA roles. Live preview, code and props.',
    group: 'Navigation',
    demo: 'glass-tabs',
    item: 'glass-tabs',
    sections: [
      { title: 'Use it for', body: [{ list: ['Two to five views of the same thing.', 'Settings in groups.'] }, 'Not for moving between pages. Use a [dock](/docs/glass-dock).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['tabs', 'GlassTab[]', 'Each has an `id`, a `label` and a `panel`. Required.'],
              ['label', 'string', 'Names the tabs for screen readers. Required.'],
              ['value', 'string', 'The open tab. Leave it out and the tabs keep their own state.'],
              ['onChange', '(id: string) => void', 'Runs when another tab opens.'],
            ],
          },
          PANE_PROPS,
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['← →', 'Open the tab before or after.'], ['Home, End', 'Open the first or last.'], ['Tab', 'Moves on into the page.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-menu',
    title: 'Glass Menu',
    summary: 'A button that opens a short list of actions.',
    about: 'A glass dropdown menu for React with a lens on the active row, arrow keys, disabled items and shortcuts. Live preview, code and props.',
    group: 'Navigation',
    demo: 'glass-menu',
    item: 'glass-menu',
    sections: [
      { title: 'Use it for', body: [{ list: ['Three to eight actions on one thing.', 'Actions that are used too rarely for a button.'] }, 'Not for every action in an app. Use a [command palette](/docs/glass-command).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'ReactNode', 'What the button says. Required.'],
              ['items', 'GlassMenuItem[]', 'Each has an `id`, a `label` and `onSelect`, and may have a `hint` and `disabled`. Required.'],
              ['align', "'start' | 'end'", 'The side of the button that the list lines up with. `start` by default.'],
            ],
          },
          'It also takes the props of [Glass Button](/docs/glass-button).',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Enter, Space or ↓', 'Opens the menu from its button.'], ['↑ ↓', 'Move through the list.'], ['Home, End', 'Go to the first or last.'], ['Enter or Space', 'Runs the action.'], ['Escape', 'Closes the menu.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-command',
    title: 'Glass Command',
    summary: 'A command palette. Type to find an action, Enter to run it.',
    about: 'A React command palette in refracting glass: type to filter, arrow keys to move, Enter to run. Accessible dialog, live preview, code and props.',
    group: 'Navigation',
    demo: 'glass-command',
    item: 'glass-command',
    sections: [
      { title: 'Use it for', body: [{ list: ['Every action of an app in one place.', 'Fast use from the keyboard.'] }, 'Not as the only way to reach an action. Show the common ones on the page too.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['open', 'boolean', 'Shows the palette. Required.'],
              ['onClose', '() => void', 'Runs on Escape, on a press outside, and before a command. Required.'],
              ['commands', 'Command[]', 'What can be found. Required.'],
              ['placeholder', 'string', '“Type a command” by default.'],
            ],
          },
          'Each command:',
          {
            props: [
              ['id', 'string', 'Unique in the list.'],
              ['label', 'string', 'What the row says.'],
              ['group', 'string', 'Shown at the end of the row, and searched.'],
              ['hint', 'string', 'Shown in place of the group.'],
              ['words', 'string', 'More words that find it.'],
              ['run', '() => void', 'Runs when it is chosen.'],
            ],
          },
          PANE_PROPS,
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['↑ ↓', 'Move through the list.'], ['Home, End', 'Go to the first or last.'], ['Enter', 'Runs the marked command.'], ['Escape', 'Closes the palette.']] }, 'The palette does not add a shortcut to open it. Listen for the one you want and set `open`.'] },
      { title: 'Accessibility', body: ['It is a native modal `dialog` with a combobox and a listbox, so focus stays inside and returns when it closes.'] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-breadcrumbs',
    title: 'Glass Breadcrumbs',
    summary: 'The way back up from a page.',
    about: 'Glass breadcrumbs for React with links or buttons, the current page marked for screen readers, and scrolling when space is short. Live preview, code and props.',
    group: 'Navigation',
    demo: 'glass-breadcrumbs',
    item: 'glass-breadcrumbs',
    sections: [
      { title: 'Use it for', body: [{ list: ['Pages that are three or more levels deep.'] }, 'Not for the steps of a form.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['items', 'GlassCrumb[]', 'Each has a `label` with an `href` or an `onPress`. The last one is the page itself. Required.'],
              ['label', 'string', 'Names it for screen readers. `Breadcrumbs` by default.'],
            ],
          },
          PANE_PROPS,
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Moves through the levels.'], ['Enter', 'Goes to one.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-pagination',
    title: 'Glass Pagination',
    summary: 'Pages of a long list. The lens glides to the open one.',
    about: 'Glass pagination for React that keeps its width as you go, folds long ranges and fits a phone. Live preview, code and props.',
    group: 'Navigation',
    demo: 'glass-pagination',
    item: 'glass-pagination',
    sections: [
      { title: 'Use it for', body: [{ list: ['Lists where people come back to a certain page.'] }, 'Not for a feed. Load more as people scroll.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['page', 'number', 'The open page. The first is 1. Required.'],
              ['pages', 'number', 'How many there are. Required.'],
              ['onChange', '(page: number) => void', 'Required.'],
              ['label', 'string', 'Names it for screen readers. `Pages` by default.'],
            ],
          },
          PANE_PROPS,
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Moves through the pages.'], ['Enter or Space', 'Opens one.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-button',
    title: 'Glass Button',
    summary: 'A button that lights up under the pointer.',
    about: 'A glass button for React that refracts its backdrop and lights up under the pointer. Turns into a plain outline inside a pane. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-button',
    item: 'glass-button',
    sections: [
      { title: 'Use it for', body: [{ list: ['A main action on top of a picture.', 'Actions inside a pane or a dialog, where it becomes an outline.'] }, 'Not for a row of places in an app. Use a [dock](/docs/glass-dock).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['look', 'Look', 'The [four knobs](/docs/material).'],
              ['appearance', "'dark' | 'light'", 'Taken from the scene if left out.'],
              ['radius', 'number', 'Corner radius in pixels. 24 by default.'],
            ],
          },
          'All other props go to the `button`, such as `onClick` and `disabled`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Enter or Space', 'Presses it.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-hold',
    title: 'Glass Hold',
    summary: 'A button to hold down. The colour fills it on the way, and drains when it is let go.',
    about: 'A hold to delete button for React: it fills while held, drains when let go, and works with keys and screen readers. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-hold',
    item: 'glass-hold',
    sections: [
      { title: 'Use it for', body: [{ list: ['Deleting, sending or paying, where one stray press must do nothing.', 'Saving people a question in a dialog.'] }, 'Not for something people do many times a day. Use a [button](/docs/glass-button) and offer to undo it.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['onHold', '() => void', 'Runs once it was held to the end. Required.'],
              ['children', 'ReactNode', 'What it does, such as `Hold to delete`. Required.'],
              ['seconds', 'number', 'How long to hold. 1.2 by default.'],
              ['danger', 'boolean', 'Fills with red. Off by default.'],
              ['done', 'ReactNode', 'Shown for a moment afterwards.'],
              ['hint', 'ReactNode', 'Shown after a press that was too short. `Keep holding` by default.'],
              ['again', 'ReactNode', 'Shown to people whose device can only press. `Press again` by default.'],
            ],
          },
          'All other props go to the `button`. It also takes `look`, `appearance`, `radius` and `plain`. Inside a pane it is an outline on that pane’s glass.',
        ],
      },
      { title: 'Without holding', body: ['Screen readers and voice control can press, but not hold. For them the first press asks for a second one, and the second one does it.'] },
      { title: 'Keyboard', body: [{ keys: [['Hold Space or Enter', 'Fills it, and does it at the end.'], ['Escape', 'Takes it back while it is held.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-slide',
    title: 'Glass Slide',
    badge: 'New',
    summary: 'A knob of glass to push to the end of its track. Let go before that, and it glides back.',
    about: 'A slide to confirm control for React with a glass knob that stretches as it moves, plus keyboard and press support. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-slide',
    item: 'glass-slide',
    sections: [
      { title: 'Use it for', body: [{ list: ['Paying, unlocking or starting something on a phone.'] }, 'Not beside other things that move sideways. Use a [hold button](/docs/glass-hold).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['children', 'ReactNode', 'What it does, such as `Slide to pay`. Required.'],
              ['onConfirm', '() => void', 'Runs when the knob reaches the end. Required.'],
              ['done', 'ReactNode', 'Shown for a moment afterwards. `Done` by default.'],
              ['again', 'ReactNode', 'Shown after a press without sliding. `Press again` by default.'],
              ['disabled', 'boolean', 'Off by default.'],
            ],
          },
          'It also takes `look`, `appearance` and `plain`.',
        ],
      },
      { title: 'Without sliding', body: ['A press on the knob asks for a second press, and the second one does it. So it works for people who cannot drag.'] },
      { title: 'Keyboard', body: [{ keys: [['→', 'Pushes the knob on. Five times is the whole way.'], ['Escape', 'Lets it glide back.'], ['Enter or Space', 'Twice does it without sliding.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-input',
    title: 'Glass Input',
    summary: 'A line of text to fill in, with room for help and for what is wrong.',
    about: 'A glass text input for React with its label inside, a hint, and an error that screen readers announce. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-input',
    item: 'glass-input',
    sections: [
      { title: 'Use it for', body: [{ list: ['Names, addresses and other short text.', 'Fields inside a dialog or a popover, where it becomes an outline.'] }, 'Not for finding an action. Use a [command palette](/docs/glass-command).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names the field. Required.'],
              ['hint', 'string', 'A line of help under the text.'],
              ['error', 'string', 'What is wrong. It takes the place of the hint.'],
            ],
          },
          'All other props go to the `input`, such as `type`, `value` and `onChange`. It also takes `look` and `appearance`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Goes to the field.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-textarea',
    title: 'Glass Textarea',
    summary: 'Several lines of text. It grows with what is written.',
    about: 'A glass textarea for React that grows as people type, counts letters, and shows a hint or an error. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-textarea',
    item: 'glass-textarea',
    sections: [
      { title: 'Use it for', body: [{ list: ['Notes, comments and messages.'] }, 'Not for one short line. Use an [input](/docs/glass-input).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names the field. Required.'],
              ['hint', 'string', 'A line of help under the text.'],
              ['error', 'string', 'What is wrong. It takes the place of the hint.'],
              ['rows', 'number', 'How tall it is when empty. 3 by default.'],
              ['maxLength', 'number', 'The most letters it takes. It also shows the count.'],
            ],
          },
          'All other props go to the `textarea`. It also takes `look` and `appearance`. In browsers without `field-sizing` it scrolls and does not grow.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Goes to the field, and on from it.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-code',
    title: 'Glass Code',
    badge: 'New',
    summary: 'A code from a message, one sign to a cell. The lens is the cursor.',
    about: 'A one-time code input for React: one real field, so paste and autofill from messages work, with a glass lens as cursor. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-code',
    item: 'glass-code',
    sections: [
      { title: 'Use it for', body: [{ list: ['Sign-in codes from a message or an app.'] }, 'Not for passwords. Use an [input](/docs/glass-input).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names the field. Required.'],
              ['value', 'string', 'Required.'],
              ['onChange', '(value: string) => void', 'Required.'],
              ['length', 'number', 'How many signs it has. 6 by default.'],
              ['onComplete', '(value: string) => void', 'Runs when the last one is in.'],
              ['letters', 'boolean', 'Takes letters too, and makes them large. Off by default.'],
              ['hint', 'string', 'A line of help under the cells.'],
              ['error', 'string', 'What is wrong. It takes the place of the hint.'],
              ['name', 'string', 'Sends the value with a form.'],
            ],
          },
          'It also takes `look`, `appearance` and `plain`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Numbers', 'Fill the cells.'], ['Backspace', 'Takes the last one away.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-select',
    title: 'Glass Select',
    summary: 'One choice from a list. The lens marks the option that Enter would take.',
    about: 'A glass select for React: arrow keys, typing to find an option, disabled options and form support. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-select',
    item: 'glass-select',
    sections: [
      { title: 'Use it for', body: [{ list: ['One choice out of four or more.'] }, 'Not for two or three choices that fit on the page. Use [tabs](/docs/glass-tabs) or a [switch](/docs/glass-switch).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names the field. Required.'],
              ['options', 'GlassOption[]', 'Each has a `value` and a `label`, and may be `disabled`. Required.'],
              ['value', 'string | null', 'The chosen one, or `null` for none. Required.'],
              ['onChange', '(value: string) => void', 'Required.'],
              ['placeholder', 'string', 'Shown while nothing is chosen. `Choose` by default.'],
              ['name', 'string', 'Sends the value with a form.'],
              ['disabled', 'boolean', 'Off by default.'],
            ],
          },
          'It also takes `look` and `appearance`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Enter, Space, ↑ or ↓', 'Opens the list.'], ['↑ ↓', 'Move through the list.'], ['Home, End', 'Go to the first or last.'], ['Letters', 'Go to the option that starts with them.'], ['Enter, Space or Tab', 'Takes the option.'], ['Escape', 'Closes the list and changes nothing.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-combobox',
    title: 'Glass Combobox',
    summary: 'One choice from a long list, found by typing part of it.',
    about: 'A glass combobox for React: type to filter, arrow keys, an empty message and form support. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-combobox',
    item: 'glass-combobox',
    sections: [
      { title: 'Use it for', body: [{ list: ['Cities, people and other lists of more than about ten.'] }, 'Not for a short list. Use a [select](/docs/glass-select).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names the field. Required.'],
              ['options', '{ value, label }[]', 'Required.'],
              ['value', 'string | null', 'The chosen one, or `null` for none. Required.'],
              ['onChange', '(value: string) => void', 'Required.'],
              ['placeholder', 'string', 'Shown while nothing is chosen. `Type to find` by default.'],
              ['empty', 'string', 'Shown when nothing fits what was typed.'],
              ['hint', 'string', 'A line of help under the field.'],
              ['name', 'string', 'Sends the value with a form.'],
            ],
          },
          'It also takes `look` and `appearance`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Letters', 'Filter the list.'], ['↑ ↓', 'Open the list and move through it.'], ['Enter', 'Takes the option.'], ['Escape', 'Closes the list and brings back the chosen one.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-checkbox',
    title: 'Glass Checkbox',
    summary: 'One thing to agree to or to pick, for use inside a pane.',
    about: 'A checkbox for glass panes in React on the native input, with a second line and a mixed state. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-checkbox',
    item: 'glass-checkbox',
    sections: [
      { title: 'Use it for', body: [{ list: ['Picking any number of things from a list.', 'Agreeing to something before a button is pressed.'] }, 'Not for a setting that works at once. Use a [switch](/docs/glass-switch).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'ReactNode', 'What it stands for. Required.'],
              ['checked', 'boolean', 'Required.'],
              ['onChange', '(checked: boolean) => void', 'Required.'],
              ['detail', 'ReactNode', 'A second line.'],
              ['mixed', 'boolean', 'Some of what it stands for is on. Off by default.'],
              ['name, value', 'string', 'Send it with a form.'],
              ['disabled', 'boolean', 'Off by default.'],
            ],
          },
          'It has no glass of its own: put it inside a [pane](/docs/glass-pane).',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Space', 'Ticks it or clears it.']] }] },
    ],
  },
  {
    path: '/docs/glass-radio',
    title: 'Glass Radio',
    summary: 'One choice out of a few, all of them in sight. For use inside a pane.',
    about: 'A radio group for glass panes in React on native inputs, with a second line for each option. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-radio',
    item: 'glass-radio',
    sections: [
      { title: 'Use it for', body: [{ list: ['Two to six choices that need a few words each.'] }, 'Not for long lists. Use a [select](/docs/glass-select).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'ReactNode', 'The question. Required.'],
              ['options', 'GlassRadioOption[]', 'Each has a `value` and a `label`, and may have a `detail` and be `disabled`. Required.'],
              ['value', 'string | null', 'The chosen one, or `null` for none. Required.'],
              ['onChange', '(value: string) => void', 'Required.'],
              ['name', 'string', 'Sends the value with a form.'],
              ['disabled', 'boolean', 'Off by default.'],
            ],
          },
          'It has no glass of its own: put it inside a [pane](/docs/glass-pane).',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Goes to the chosen one.'], ['↑ ↓ ← →', 'Choose the one before or after.']] }] },
    ],
  },
  {
    path: '/docs/glass-segmented',
    title: 'Glass Segmented',
    summary: 'Two to five short choices side by side. The lens glides to the chosen one.',
    about: 'A glass segmented control for React on native radio inputs, with a lens that glides to the choice. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-segmented',
    item: 'glass-segmented',
    sections: [
      { title: 'Use it for', body: [{ list: ['Changing how the same thing is shown, such as day, week and month.'] }, 'Not for showing different content. Use [tabs](/docs/glass-tabs).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['options', 'GlassSegment[]', 'Each has a `value` and a `label`. An icon alone also needs a `name`. Required.'],
              ['value', 'string', 'Required.'],
              ['onChange', '(value: string) => void', 'Required.'],
            ],
          },
          'It also takes `look` and `appearance`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Goes to the chosen one.'], ['← →', 'Choose the one before or after.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-switch',
    title: 'Glass Switch',
    summary: 'Turns one thing on or off at once, for use inside a pane.',
    about: 'An on/off switch for glass panes in React, built on a native checkbox with the switch role. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-switch',
    item: 'glass-switch',
    sections: [
      { title: 'Use it for', body: [{ list: ['Settings that work the moment they change.'] }, 'Not for choices that wait for a Save button. Use a checkbox.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'ReactNode', 'What it turns on. Required.'],
              ['checked', 'boolean', 'Required.'],
              ['onChange', '(checked: boolean) => void', 'Required.'],
              ['disabled', 'boolean', 'Off by default.'],
            ],
          },
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Space', 'Turns it on or off.']] }] },
    ],
  },
  {
    path: '/docs/glass-slider',
    title: 'Glass Slider',
    summary: 'A value on a line, for use inside a pane.',
    about: 'A slider for glass panes in React, built on the native range input, with a shown value and your own format. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-slider',
    item: 'glass-slider',
    sections: [
      { title: 'Use it for', body: [{ list: ['Values where the feel matters more than the number, such as volume.'] }, 'Not for exact numbers. Use a number field.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names the value. Required.'],
              ['value', 'number', 'Required.'],
              ['onChange', '(value: number) => void', 'Required.'],
              ['min, max, step', 'number', '0, 100 and 1 by default.'],
              ['format', '(value: number) => string', 'How the value is shown and read aloud.'],
            ],
          },
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['← →', 'Change the value by one step.'], ['Home, End', 'Go to the lowest or highest.']] }] },
    ],
  },
  {
    path: '/docs/glass-range',
    title: 'Glass Range',
    badge: 'New',
    summary: 'From one value to another on a line, for use inside a pane.',
    about: 'A range slider with two ends for glass panes in React, on native inputs, with a least distance between them. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-range',
    item: 'glass-range',
    sections: [
      { title: 'Use it for', body: [{ list: ['Prices, times and other filters with a lower and an upper end.'] }, 'Not for one value. Use a [slider](/docs/glass-slider).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'What it is about. Required.'],
              ['value', '[number, number]', 'The lower and the upper end. Required.'],
              ['onChange', '(value: [number, number]) => void', 'Required.'],
              ['min, max, step', 'number', '0, 100 and 1 by default.'],
              ['gap', 'number', 'The least there must be between the two. 0 by default.'],
              ['format', '(value: number) => string', 'A value as it is shown and read aloud.'],
              ['names', '[string, string]', 'Name the two ends for screen readers. `From` and `To` by default.'],
              ['disabled', 'boolean', 'Off by default.'],
            ],
          },
          'It has no glass of its own: put it inside a [pane](/docs/glass-pane).',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Goes to one end, then the other.'], ['← →', 'Move it by a step.'], ['Home, End', 'Move it as far as it goes.']] }] },
    ],
  },
  {
    path: '/docs/glass-dial',
    title: 'Glass Dial',
    badge: 'New',
    summary: 'A knob to turn. The lens is its notch, and it stops at both ends.',
    about: 'A rotary knob for React that counts how far the hand turns, so it never jumps from end to end, with full keys. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-dial',
    item: 'glass-dial',
    sections: [
      { title: 'Use it for', body: [{ list: ['Volume, heat or a timer, where the feel matters more than the exact number.'] }, 'Not for exact numbers. Use a [stepper](/docs/glass-stepper).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Shown under the value, and names it. Required.'],
              ['value', 'number', 'Required.'],
              ['onChange', '(value: number) => void', 'Required.'],
              ['min, max, step', 'number', '0, 100 and 1 by default.'],
              ['format', '(value: number) => string', 'The value as it is shown and read aloud.'],
              ['size', 'number', 'Across, in CSS px. 184 by default.'],
              ['disabled', 'boolean', 'Off by default.'],
            ],
          },
          'It also takes `look`, `appearance` and `plain`.',
        ],
      },
      { title: 'By hand', body: ['Turn it from anywhere on it, or press a place on the ring. The scroll wheel turns it only after it was pressed or reached with Tab.'] },
      { title: 'Keyboard', body: [{ keys: [['↑ → and ↓ ←', 'Turn it by a step.'], ['Page Up, Page Down', 'Turn it by a tenth.'], ['Home, End', 'Go to the ends.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-stepper',
    title: 'Glass Stepper',
    summary: 'A small number with less and more, for use inside a pane.',
    about: 'A number stepper for glass panes in React: hold to repeat, limits, your own format and full keyboard control. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-stepper',
    item: 'glass-stepper',
    sections: [
      { title: 'Use it for', body: [{ list: ['Small counts, such as guests or copies.'] }, 'Not for large or exact numbers. Use an [input](/docs/glass-input).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names the number. Required.'],
              ['value', 'number', 'Required.'],
              ['onChange', '(value: number) => void', 'Required.'],
              ['min, max, step', 'number', '0, 99 and 1 by default.'],
              ['format', '(value: number) => string', 'How the value is shown and read aloud.'],
              ['disabled', 'boolean', 'Off by default.'],
            ],
          },
          'It has no glass of its own: put it inside a [pane](/docs/glass-pane).',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['↑ ↓', 'Change the number by one step.'], ['Page Up, Page Down', 'Change it by ten steps.'], ['Home, End', 'Go to the lowest or highest.']] }] },
    ],
  },
  {
    path: '/docs/glass-calendar',
    title: 'Glass Calendar',
    summary: 'One day from a month. The lens rests on the chosen day.',
    about: 'A glass calendar for React with limits, any week start, any language and full keyboard control. No date library. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-calendar',
    item: 'glass-calendar',
    sections: [
      { title: 'Use it for', body: [{ list: ['Choosing a day that is near today.'] }, 'Not for a date of birth. Use an [input](/docs/glass-input).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['value', 'Date | null', 'The chosen day, or `null` for none. Required.'],
              ['onChange', '(day: Date) => void', 'Gets the day at noon, local time. Required.'],
              ['min, max', 'Date', 'The first and last day that can be chosen.'],
              ['weekStart', 'number', '0 is Sunday. 1, Monday, by default.'],
              ['locale', 'string', 'Such as `ms-MY`. The visitor’s own by default.'],
            ],
          },
          PANE_PROPS,
        ],
      },
      { title: 'Server rendering', body: ['The month, today and the language come from the visitor’s computer. On a page that is made on a server, give it a `value` and a `locale`, or show it only in the browser.'] },
      { title: 'Keyboard', body: [{ keys: [['← →', 'Go to the day before or after.'], ['↑ ↓', 'Go to the week before or after.'], ['Home, End', 'Go to the first or last day of the week.'], ['Page Up, Page Down', 'Go to the month before or after. With Shift, the year.'], ['Enter or Space', 'Chooses the day.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-reel',
    title: 'Glass Reel',
    summary: 'Wheels to flick and drag. They turn under one lens and land on a row.',
    about: 'A wheel picker for React with drag, flick, endless wheels, typing and full keyboard support, under a glass lens. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-reel',
    item: 'glass-reel',
    sections: [
      { title: 'Use it for', body: [{ list: ['A few short lists that are chosen together.', 'Choices on a phone, where a flick is faster than a list.'] }, 'Not for one long list. Use a [combobox](/docs/glass-combobox).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['wheels', 'GlassWheel[]', 'From left to right. Each is one list and its value. Required.'],
            ],
          },
          PANE_PROPS,
        ],
      },
      {
        title: 'A wheel',
        body: [
          {
            props: [
              ['label', 'string', 'What is chosen on it. Each wheel needs its own. Required.'],
              ['options', 'GlassReelOption[]', 'Each has a `value` and a `label`, and may have a `name` that is read aloud in its place. Required.'],
              ['value', 'string', 'Required.'],
              ['onChange', '(value: string) => void', 'Runs as soon as it is clear where the wheel will land. Required.'],
              ['loop', 'boolean', 'Goes round and round. It needs nine options or more. Off by default.'],
            ],
          },
          'The scroll wheel turns a wheel only after it was pressed or reached with Tab, so a page scrolls on past it.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab, ← →', 'Move between the wheels.'], ['↑ ↓', 'Go to the next option, or to the one before.'], ['Page Up, Page Down', 'Move by five.'], ['Home, End', 'Go to the first or the last.'], ['Letters and numbers', 'Go to the option that starts with them.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-date-reel',
    title: 'Glass Date Reel',
    summary: 'A date, a time or both, turned in on wheels.',
    about: 'A date and time wheel picker for React that follows the locale, keeps to a range and never lands on 31 February. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-date-reel',
    item: 'glass-date-reel',
    sections: [
      { title: 'Use it for', body: [{ list: ['A date that is near, and its time.', 'Birthdays, where a calendar takes many presses.'] }, 'Not for choosing by weekday. Use a [calendar](/docs/glass-calendar).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['value', 'Date', 'Required.'],
              ['onChange', '(value: Date) => void', 'Required.'],
              ['mode', "'date' | 'time' | 'both'", '`date` by default.'],
              ['min, max', 'Date', 'The first and the last that can be chosen. Without them the years go from 100 back to 20 ahead.'],
              ['minuteStep', 'number', 'Minutes between two rows. 1 by default.'],
              ['locale', 'string', 'Such as `ms-MY`: it sets the names, the order and the clock. The visitor’s own by default.'],
              ['hour12', 'boolean', 'A clock of 12 hours, or of 24. The locale’s own by default.'],
            ],
          },
          PANE_PROPS,
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab, ← →', 'Move between the wheels.'], ['↑ ↓', 'Go later or earlier.'], ['Page Up, Page Down', 'Move by five.'], ['Home, End', 'Go to the first or the last.'], ['Letters and numbers', 'Go to the one that starts with them, such as `1` `5` for 15.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-color',
    title: 'Glass Color',
    badge: 'New',
    summary: 'A colour from an area, a line of hues, or its own code.',
    about: 'A colour picker for React with a strength and brightness area, hue slider, hex field, swatches and an eyedropper. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-color',
    item: 'glass-color',
    sections: [
      { title: 'Use it for', body: [{ list: ['Choosing an accent, a label or a background.'] }, 'Not for a few fixed colours. Use a [radio group](/docs/glass-radio).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['value', 'string', 'Such as `#e07a45`. Required.'],
              ['onChange', '(value: string) => void', 'Always gives six digits, such as `#ffffff`. Required.'],
              ['swatches', 'string[]', 'Colours to take with one press.'],
            ],
          },
          'It also takes `look`, `appearance` and `plain`. Inside a pane it has no glass of its own.',
        ],
      },
      { title: 'From the screen', body: ['In browsers with an eyedropper, such as Chrome and Edge, a button takes a colour from anywhere on the screen.'] },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Goes through the area, the hues, the code and the swatches.'], ['← →', 'In the area: less or more strength.'], ['↑ ↓', 'In the area: brighter or darker.'], ['Shift + arrow keys', 'Ten times as far.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-drop',
    title: 'Glass Drop',
    badge: 'New',
    summary: 'A place to drop files on, or to press and choose them.',
    about: 'A file drop zone for React on the native file input, with checks for kind and size, a list and remove buttons. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-drop',
    item: 'glass-drop',
    sections: [
      { title: 'Use it for', body: [{ list: ['Photos, papers and other files to send.'] }, 'Not for sending the files. It gives them to you, and you send them.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'What to do. Required.'],
              ['files', 'File[]', 'Required.'],
              ['onChange', '(files: File[]) => void', 'Required.'],
              ['accept', 'string', 'As for a file input, such as `image/*,.pdf`. It is checked for dropped files too.'],
              ['multiple', 'boolean', 'Takes more than one. Off by default.'],
              ['maxSize', 'number', 'The largest a file may be, in bytes.'],
              ['hint', 'string', 'What may be dropped, in words.'],
              ['disabled', 'boolean', 'Off by default.'],
            ],
          },
          'It also takes `look`, `appearance` and `plain`.',
        ],
      },
      { title: 'Check them again', body: ['What it refuses is for the comfort of people. A server must still check every file that it gets.'] },
      { title: 'Keyboard', body: [{ keys: [['Enter or Space', 'Opens the window to choose files.'], ['Tab', 'Goes on to the files, to remove them.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-table',
    title: 'Glass Table',
    badge: 'New',
    summary: 'Rows and columns. A press on a heading puts the rows in order.',
    about: 'A data table for React with sorting, ticked rows, scrolling and a glass lens that follows the pointer. Live preview, code and props.',
    group: 'Data',
    demo: 'glass-table',
    item: 'glass-table',
    sections: [
      { title: 'Use it for', body: [{ list: ['Up to a few hundred rows that people compare.'] }, 'Not for thousands of rows. It draws every one, so use [pages](/docs/glass-pagination).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Shown above the table, and names it. Required.'],
              ['columns', 'GlassTableColumn[]', 'What to show, from left to right. Required.'],
              ['rows', '{ id: string, … }[]', 'Required.'],
              ['sort', '{ key, down? }', 'The column it is in order of at first.'],
              ['selected', 'string[]', 'The ids of the ticked rows.'],
              ['onSelect', '(ids: string[]) => void', 'With this and `selected`, rows get boxes to tick.'],
              ['empty', 'ReactNode', 'Shown when there are no rows.'],
            ],
          },
          'It also takes `look`, `appearance` and `plain`. Set `--glass-table-height` to give it a height of its own, and it scrolls.',
        ],
      },
      {
        title: 'A column',
        body: [
          {
            props: [
              ['key', 'string', 'The name of the value in a row. Required.'],
              ['title', 'string', 'Its heading. Required.'],
              ['align', "'start' | 'end'", 'Use `end` for numbers. `start` by default.'],
              ['show', '(row) => ReactNode', 'What a cell shows. The value itself by default.'],
              ['sorts', 'boolean', 'Off for a column that has no order. On by default.'],
            ],
          },
          'Numbers and dates are ordered by size, and text by its letters. Rows with no value come last.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Moves through the headings and the boxes.'], ['Enter or Space', 'On a heading: puts the rows in order, and turns the order around.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-tree',
    title: 'Glass Tree',
    badge: 'New',
    summary: 'Things inside things. The lens rests on the chosen one.',
    about: 'A tree view for React with folders, full keyboard moves, type to find and correct levels for screen readers. Live preview, code and props.',
    group: 'Data',
    demo: 'glass-tree',
    item: 'glass-tree',
    sections: [
      { title: 'Use it for', body: [{ list: ['Files and folders, or chapters of a book.'] }, 'Not for the pages of a site. Use a [sidebar](/docs/glass-sidebar).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['items', 'GlassTreeItem[]', 'Each has an `id` and a `label`, and may have an `icon` and its own `items`. Required.'],
              ['selected', 'string | null', 'Required.'],
              ['onSelect', '(id: string) => void', 'Required.'],
              ['open', 'string[]', 'The ids that are open at first.'],
            ],
          },
          'It also takes `look`, `appearance` and `plain`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['↑ ↓', 'Move through what is in sight.'], ['→', 'Opens it, or goes to the first thing inside.'], ['←', 'Closes it, or goes to what holds it.'], ['Home, End', 'Go to the first or the last.'], ['Enter or Space', 'Chooses it.'], ['Letters', 'Go to the next one that starts with them.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-sortable',
    title: 'Glass Sortable',
    badge: 'New',
    summary: 'Rows to put in order. The lens carries the lifted one, and the others make room.',
    about: 'A sortable list for React: drag to reorder by mouse and touch, full keyboard moves and spoken updates, no dependencies. Live preview, code and props.',
    group: 'Data',
    demo: 'glass-sortable',
    item: 'glass-sortable',
    sections: [
      { title: 'Use it for', body: [{ list: ['Stops on a route, songs in a list, or what to do first.'] }, 'Not for moving things between lists. Use a [kanban](/docs/glass-kanban).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['items', 'GlassSortableItem[]', 'Each has an `id` and a `title`, and may have a `detail`. Required.'],
              ['onChange', '(items) => void', 'Gives them in the new order. Required.'],
              ['children', '(item) => ReactNode', 'What a row shows, in place of its title and detail.'],
            ],
          },
          'It also takes `look`, `appearance` and `plain`.',
        ],
      },
      { title: 'By hand', body: [{ list: ['A mouse drags a row from anywhere on it.', 'A finger rests on the row for a moment and then drags, so the page still scrolls.', 'Without dragging: press the handle, then the row whose place it takes, and the handle again.'] }] },
      { title: 'Keyboard', body: [{ keys: [['Enter or Space', 'On a handle: lifts the row, and drops it.'], ['↑ ↓', 'Move the lifted row.'], ['Home, End', 'Move it to the top or the bottom.'], ['Escape', 'Puts it back.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-kanban',
    title: 'Glass Kanban',
    summary: 'Cards in columns. Drag one, and the lens shows where it will land.',
    about: 'A glass kanban board for React: drag and drop by mouse and touch, full keyboard moves, spoken updates, no dependencies. Live preview, code and props.',
    group: 'Data',
    demo: 'glass-kanban',
    item: 'glass-kanban',
    sections: [
      { title: 'Use it for', body: [{ list: ['Tasks, orders or people that go through stages.'] }, 'Not for long tables. It draws every card.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['columns', 'GlassKanbanColumn[]', 'Each has an `id`, a `title` and its `cards`. A card has an `id` and a `title`, and may have a `detail`. Required.'],
              ['onChange', '(columns, move) => void', 'Gives the new columns, and the move itself to save: `card`, `from`, `to` and `index`. Required.'],
              ['children', '(card) => ReactNode', 'What a card shows, in place of its title and detail.'],
            ],
          },
          'It also takes `look`, `appearance` and `plain`. Set `--glass-kanban-height` to give the columns a height of their own, and they scroll.',
        ],
      },
      { title: 'By hand', body: [{ list: ['A mouse drags a card from anywhere on it.', 'A finger rests on the card for a moment and then drags, so the page still scrolls.', 'Without dragging: press the handle, then “Here” on another column, and the handle again.'] }] },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Moves through the handles of the cards.'], ['Enter or Space', 'Lifts the card, and drops it.'], ['↑ ↓ ← →', 'Move the lifted card.'], ['Home, End', 'Move it to the top or the bottom of the column.'], ['Escape', 'Puts it back.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-timeline',
    title: 'Glass Timeline',
    badge: 'New',
    summary: 'A day of events. Drag one to another time, or stretch it from its lower edge.',
    about: 'A day view calendar for React: drag events to move, stretch to resize, overlaps side by side, with full keyboard support. Live preview, code and props.',
    group: 'Data',
    demo: 'glass-timeline',
    item: 'glass-timeline',
    sections: [
      { title: 'Use it for', body: [{ list: ['A day of appointments, shifts or bookings.'] }, 'Not for choosing a day. Use a [calendar](/docs/glass-calendar).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['events', 'GlassTimelineEvent[]', 'Each has an `id`, a `title`, a `start` and an `end` in minutes from midnight, and may have a `color`. Required.'],
              ['onChange', '(events, changed) => void', 'Gives all events, and the one that was moved. Required.'],
              ['onOpen', '(event) => void', 'Runs when an event is pressed.'],
              ['from, to', 'number', 'The first and the last hour shown. 8 and 18 by default.'],
              ['step', 'number', 'Minutes that a drag snaps to. 15 by default.'],
              ['hour', 'number', 'Height of an hour in CSS px. 56 by default.'],
              ['locale', 'string', 'Such as `ms-MY`. The visitor’s own by default.'],
            ],
          },
          'It also takes `look`, `appearance` and `plain`. Set `--glass-timeline-height` to give it a height of its own, and it scrolls.',
        ],
      },
      { title: 'Without dragging', body: ['Use `onOpen` to open a form with the times. Some people cannot drag, and on a phone they have no arrow keys.'] },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Moves through the events by time.'], ['↑ ↓', 'Move it earlier or later.'], ['Page Up, Page Down', 'Move it by an hour.'], ['Shift with those', 'Changes its end only.'], ['Escape', 'While dragging: puts it back.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-toast',
    title: 'Glass Toast',
    summary: 'Short messages from anywhere in the app.',
    about: 'Glass toast messages for React: call toast() from anywhere, with an action, a second line and a pause while you read. Live preview, code and props.',
    group: 'Feedback',
    demo: 'glass-toast',
    item: 'glass-toast',
    sections: [
      { title: 'Use it for', body: [{ list: ['Saying that something worked.', 'Offering to undo it.'] }, 'Not for errors that must be fixed. Say those next to the field.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['text', 'string', 'What happened.'],
              ['detail', 'string', 'A second line.'],
              ['action', '{ label, onPress }', 'One thing to do about it, such as Undo.'],
              ['stay', 'number', 'How long it stays, in ms. 5000 by default, and 0 keeps it.'],
            ],
          },
          'Those are for `toast(text, options)`. Put one `GlassToaster` inside the scene. It takes `look` and `appearance`.',
        ],
      },
      { title: 'Accessibility', body: ['Toasts are read aloud without moving the focus. The clock stops while the pointer or the focus is on one.'] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-alert',
    title: 'Glass Alert',
    summary: 'Something to know about this page, which stays until it is dealt with.',
    about: 'A glass alert for React in four kinds, each with its own shape, with an action and a way to close it. Live preview, code and props.',
    group: 'Feedback',
    demo: 'glass-alert',
    item: 'glass-alert',
    sections: [
      { title: 'Use it for', body: [{ list: ['A problem with the account or the page.', 'News that people must not miss.'] }, 'Not for saying that something worked. Use a [toast](/docs/glass-toast).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['title', 'string', 'What is the matter. Required.'],
              ['kind', "'info' | 'success' | 'warning' | 'danger'", 'Changes the icon. Screen readers hear `warning` and `danger` at once. `info` by default.'],
              ['children', 'ReactNode', 'A few more words.'],
              ['action', '{ label, onPress }', 'One thing to do about it.'],
              ['onClose', '() => void', 'Adds a button that closes it.'],
            ],
          },
          PANE_PROPS,
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Goes to the action and the close button.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-progress',
    title: 'Glass Progress',
    summary: 'How far something has come, for use inside a pane.',
    about: 'A progress bar and a progress ring for glass panes in React, with your own words for the value and a waiting state. Live preview, code and props.',
    group: 'Feedback',
    demo: 'glass-progress',
    item: 'glass-progress',
    sections: [
      { title: 'Use it for', body: [{ list: ['Uploads, exports and other work that takes more than a second.', 'How much of something is used, as a ring.'] }, 'Not for something people can change. Use a [slider](/docs/glass-slider).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'What is going on. Required.'],
              ['value', 'number | null', 'Leave it out while nobody knows how long it takes.'],
              ['max', 'number', '100 by default.'],
              ['format', '(value, max) => string', 'How the value is shown and read aloud. A percentage by default.'],
              ['shape', "'bar' | 'ring'", '`bar` by default.'],
            ],
          },
          'It has no glass of its own: put it inside a [pane](/docs/glass-pane).',
        ],
      },
    ],
  },
  {
    path: '/docs/glass-badge',
    title: 'Glass Badge',
    summary: 'A word or a number about the thing beside it.',
    about: 'A glass badge for React with an optional light that beats while something is live. Turns into an outline inside a pane. Live preview, code and props.',
    group: 'Feedback',
    demo: 'glass-badge',
    item: 'glass-badge',
    sections: [
      { title: 'Use it for', body: [{ list: ['A count, or a state such as Beta.', 'Showing that something is live, with `dot="live"`.'] }, 'Not for something to press. Use a [button](/docs/glass-button).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['children', 'ReactNode', 'The word or the number. Required.'],
              ['dot', "boolean | 'live'", 'A small light before the words. `live` makes it beat.'],
            ],
          },
          'It also takes `look` and `appearance`.',
        ],
      },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-loupe',
    title: 'Glass Loupe',
    badge: 'New',
    summary: 'A round lens to drag over a picture. The glass itself magnifies it.',
    about: 'A magnifying glass for images in React, drawn in WebGL with a real bent rim and sharp detail. Drag, press or use the keys. Live preview, code and props.',
    group: 'Showpieces',
    demo: 'glass-loupe',
    item: 'glass-loupe',
    sections: [
      { title: 'Use it for', body: [{ list: ['Maps, artworks and products with fine detail.'] }, 'Not for reading text that is too small. Make the text larger.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['src', 'string', 'The picture. Large, or an SVG, so there is more to see. Required.'],
              ['alt', 'string', 'What is on it. Required.'],
              ['zoom', 'number', 'How many times larger it shows things, at first. 2.5 by default.'],
              ['size', 'number', 'Across, in CSS px. 148 by default.'],
              ['start', '{ x, y }', 'Where it lies at first, in shares of the picture. The middle by default.'],
              ['label', 'string', 'Names it for screen readers. `Loupe` by default.'],
            ],
          },
          'All other props go to the outer element. It fills the width that it gets, so set `maxWidth`.',
        ],
      },
      { title: 'Pictures from other sites', body: ['The picture is drawn into a canvas, so one from another site needs that site to allow it (CORS). Without that, only the plain picture is shown.'] },
      { title: 'Keyboard', body: [{ keys: [['Arrow keys', 'Move it by 12 pixels, or by 48 with Shift.'], ['+ and −', 'Show things larger or smaller, from 1.5 to 6 times.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-compare',
    title: 'Glass Compare',
    badge: 'New',
    summary: 'Two pictures and a handle of clear glass between them, which bends the seam.',
    about: 'A before and after slider for React with a real glass handle that bends the seam, on a native range input. Live preview, code and props.',
    group: 'Showpieces',
    demo: 'glass-compare',
    item: 'glass-compare',
    sections: [
      { title: 'Use it for', body: [{ list: ['Before and after a change, a repair or a filter.'] }, 'Not for pictures of different sizes. They must match.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'What is compared, for screen readers. Required.'],
              ['before', '{ src, alt, label? }', 'The picture on the left. Its label is `Before` by default. Required.'],
              ['after', '{ src, alt, label? }', 'The one on the right. Its label is `After` by default. Required.'],
              ['start', 'number', 'Where the handle is at first, from 0 to 100. 50 by default.'],
            ],
          },
          'All other props go to the outer element. It fills the width that it gets, so set `maxWidth`.',
        ],
      },
      { title: 'Pictures from other sites', body: ['The picture is drawn into a canvas, so one from another site needs that site to allow it (CORS). Without that, only the plain picture is shown.'] },
      { title: 'Keyboard', body: [{ keys: [['← →', 'Move the handle.'], ['Home, End', 'Show only one of the two.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-deck',
    title: 'Glass Deck',
    badge: 'New',
    summary: 'A pile of cards to decide on. A card goes where it is thrown, and can be called back.',
    about: 'A swipe card deck for React: throw left or right, undo, buttons and arrow keys, over real glass. Live preview, code and props.',
    group: 'Showpieces',
    demo: 'glass-deck',
    item: 'glass-deck',
    sections: [
      { title: 'Use it for', body: [{ list: ['Going through suggestions, words to learn or photos to keep.'] }, 'Not where people need to compare. Show the cards side by side.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['cards', '{ id, title, … }[]', 'The title is read aloud when a card is gone. Required.'],
              ['children', '(card) => ReactNode', 'What a card shows. Required.'],
              ['onDecide', "(card, side: 'left' | 'right') => void", 'Required.'],
              ['onUndo', '(card) => void', 'Runs when the last decision is taken back.'],
              ['left, right', 'string', 'What the two sides mean. `Skip` and `Keep` by default.'],
              ['empty', 'ReactNode', 'Shown when all cards are gone.'],
            ],
          },
          'It also takes `look`, `appearance` and `plain`.',
        ],
      },
      { title: 'Keep the list', body: ['Give it the same `cards` all the way through. It counts for itself how many are gone, so a card can come back.'] },
      { title: 'Keyboard', body: [{ keys: [['← →', 'Throw the card to that side.'], ['Tab', 'Goes through the buttons.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-player',
    title: 'Glass Player',
    summary: 'What is playing, with its line and its buttons.',
    about: 'A glass media player for React: cover, title, position and buttons, ready to connect to an audio element. Live preview, code and props.',
    group: 'Showpieces',
    demo: 'glass-player',
    item: 'glass-player',
    sections: [
      { title: 'Use it for', body: [{ list: ['Music, podcasts and voice notes.'] }, 'Not for video, which needs its own controls on the picture.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['title', 'string', 'Required.'],
              ['artist', 'string', 'A second line.'],
              ['cover', 'ReactNode', 'A picture, about 64 px square.'],
              ['time, duration', 'number', 'In seconds. Required.'],
              ['playing', 'boolean', 'Required.'],
              ['onPlay', '(playing: boolean) => void', 'Runs on play and on pause. Required.'],
              ['onSeek', '(time: number) => void', 'Runs when the line is moved. Required.'],
              ['onPrevious, onNext', '() => void', 'Add their buttons.'],
            ],
          },
          PANE_PROPS,
        ],
      },
      {
        title: 'With sound',
        body: [
          'The player shows the state and an audio element keeps it:',
          {
            file: 'song.tsx',
            code: `const audio = useRef<HTMLAudioElement>(null)
const [time, setTime] = useState(0)
const [duration, setDuration] = useState(0)
const [playing, setPlaying] = useState(false)

return (
  <>
    <audio
      ref={audio}
      src="/song.mp3"
      onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
      onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
      onPlay={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
    />
    <GlassPlayer
      title="Low Tide"
      time={time}
      duration={duration}
      playing={playing}
      onPlay={(on) => (on ? audio.current!.play() : audio.current!.pause())}
      onSeek={(to) => (audio.current!.currentTime = to)}
    />
  </>
)`,
          },
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Moves through the line and the buttons.'], ['← →', 'Move the position by a second.'], ['Enter or Space', 'Presses a button.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-controls',
    title: 'Glass Controls',
    summary: 'A control centre: switches with icons, and levels under them.',
    about: 'A glass control centre for React with icon switches and thick level sliders, all on native controls. Live preview, code and props.',
    group: 'Showpieces',
    demo: 'glass-controls',
    item: 'glass-controls',
    sections: [
      { title: 'Use it for', body: [{ list: ['Quick settings in a desktop, a car or a home app.'] }, 'Not for a page of settings. Use [switches](/docs/glass-switch) and [sliders](/docs/glass-slider) in a pane.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['toggles', 'ControlToggle[]', 'Each has an `id`, a `label`, an `icon`, `on` and `onChange`, and may have a `detail`. Required.'],
              ['levels', 'ControlLevel[]', 'Each has an `id`, a `label`, an `icon`, a `value` from 0 to 100 and `onChange`.'],
            ],
          },
          'It also takes `look` and `appearance`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Moves through the controls.'], ['Enter or Space', 'Turns a switch on or off.'], ['← →', 'Change a level.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-notifications',
    title: 'Glass Notifications',
    summary: 'A pile that opens into a list. Drag one aside to dismiss it.',
    about: 'A glass notification stack for React: a pile that opens into a list, with dragging to dismiss and buttons for the keyboard. Live preview, code and props.',
    group: 'Showpieces',
    demo: 'glass-notifications',
    item: 'glass-notifications',
    sections: [
      { title: 'Use it for', body: [{ list: ['News from several apps or people in one place.'] }, 'Not for a message that goes by itself. Use a [toast](/docs/glass-toast).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names the list for screen readers. Required.'],
              ['items', 'GlassNotification[]', 'Each has an `id`, an `app` and a `title`, and may have a `text`, a `time`, an `icon` and `onPress`. The newest comes first. Required.'],
              ['onDismiss', '(id: string) => void', 'Take that one out of `items`. Required.'],
              ['onClear', '() => void', 'Adds a button for all of them at once.'],
            ],
          },
          'It also takes `look` and `appearance`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Enter or Space', 'Opens the pile, or the one in focus.'], ['Tab', 'Moves through them and their dismiss buttons.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-switcher',
    title: 'Glass Switcher',
    summary: 'The open apps in a row over the page. The lens moves along until one is taken.',
    about: 'A glass app switcher for React, like the one on a desktop: a lens moves along the open apps with the keyboard or the pointer. Live preview, code and props.',
    group: 'Showpieces',
    demo: 'glass-switcher',
    item: 'glass-switcher',
    sections: [
      { title: 'Use it for', body: [{ list: ['Going back and forth between a few open things, such as files or chats.'] }, 'Not for finding one of many. Use a [command palette](/docs/glass-command).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['apps', 'SwitcherApp[]', 'Each has an `id`, a `label` and an `icon`. The one used last comes first. Required.'],
              ['open', 'boolean', 'Required.'],
              ['onClose', '() => void', 'Runs on Escape, on a press outside and after a choice. Required.'],
              ['onSelect', '(id: string) => void', 'Runs with the choice. Required.'],
              ['start', 'string', 'Where the lens starts. The second app by default.'],
            ],
          },
          'It also takes `look` and `appearance`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab or ← →', 'Move the lens.'], ['Home, End', 'Go to the first or last.'], ['Enter or Space', 'Takes the app.'], ['Escape', 'Closes it.']] }] },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/changelog',
    title: 'Changelog',
    summary: 'What is new, what got better and what was fixed.',
    about: 'Every version of Neoteric UI: new glass components for React, improvements and fixes, with dates.',
    group: 'More',
    sections: [
      {
        title: 'Version 0.6.0',
        body: [
          '28 December 2026. Fourteen components, and glass that magnifies.',
          {
            changes: [
              ['New', '[Glass Loupe](/docs/glass-loupe), a round lens that really magnifies a picture, and [Glass Compare](/docs/glass-compare), whose handle bends the seam between two.'],
              ['New', '[Glass Deck](/docs/glass-deck), cards to throw to one side or the other, with a way back.'],
              ['New', 'A kind for data: [Glass Table](/docs/glass-table), [Glass Tree](/docs/glass-tree), [Glass Sortable](/docs/glass-sortable) and [Glass Timeline](/docs/glass-timeline). Kanban has moved there too.'],
              ['New', 'Forms: [Glass Slide](/docs/glass-slide), [Glass Code](/docs/glass-code), [Glass Range](/docs/glass-range), [Glass Dial](/docs/glass-dial), [Glass Color](/docs/glass-color) and [Glass Drop](/docs/glass-drop).'],
              ['New', 'Surfaces: [Glass Split](/docs/glass-split), two panes that share their room.'],
              ['New', '`GlassScene` takes `detail`, which paints the backdrop finer for glass that magnifies it.'],
            ],
          },
        ],
      },
      {
        title: 'Version 0.5.0',
        body: [
          '28 December 2026. Four components that are hard to get right.',
          {
            changes: [
              ['New', '[Glass Hold](/docs/glass-hold), a button to hold down for what cannot be undone.'],
              ['New', '[Glass Kanban](/docs/glass-kanban), cards in columns to drag by hand or move with the keys.'],
              ['New', '[Glass Reel](/docs/glass-reel) and [Glass Date Reel](/docs/glass-date-reel), wheels to flick for lists, dates and times.'],
              ['Fixed', 'In the docs, a press on a section under “On this page” glides there. It no longer jumps first, and the marker goes straight to it.'],
              ['Improved', 'The header of the docs stays in sight.'],
            ],
          },
        ],
      },
      {
        title: 'Version 0.4.0',
        body: [
          '28 December 2026. Eighteen more components, sorted into five kinds.',
          {
            changes: [
              ['New', 'Surfaces: [Glass Drawer](/docs/glass-drawer) and [Glass Accordion](/docs/glass-accordion).'],
              ['New', 'Navigation: [Glass Breadcrumbs](/docs/glass-breadcrumbs) and [Glass Pagination](/docs/glass-pagination).'],
              ['New', 'Forms: [Glass Textarea](/docs/glass-textarea), [Glass Combobox](/docs/glass-combobox), [Glass Checkbox](/docs/glass-checkbox), [Glass Radio](/docs/glass-radio), [Glass Segmented](/docs/glass-segmented), [Glass Stepper](/docs/glass-stepper) and [Glass Calendar](/docs/glass-calendar).'],
              ['New', 'Feedback: [Glass Alert](/docs/glass-alert), [Glass Progress](/docs/glass-progress) and [Glass Badge](/docs/glass-badge).'],
              ['New', 'Showpieces: [Glass Player](/docs/glass-player), [Glass Controls](/docs/glass-controls), [Glass Notifications](/docs/glass-notifications) and [Glass Switcher](/docs/glass-switcher).'],
              ['New', 'The docs and the [gallery](/gallery) list the components by kind, with a box to find one.'],
              ['Improved', 'Selected text inside a pane turns the ink of the glass inside out.'],
            ],
          },
        ],
      },
      {
        title: 'Version 0.3.0',
        body: [
          '28 December 2026. Forms, and a page with every component on it.',
          {
            changes: [
              ['New', '[Glass Input](/docs/glass-input), [Glass Select](/docs/glass-select), [Glass Popover](/docs/glass-popover), [Glass Tooltip](/docs/glass-tooltip) and [Glass Sidebar](/docs/glass-sidebar).'],
              ['New', 'The [gallery](/gallery), with every component live.'],
              ['Improved', 'The list of a [Glass Menu](/docs/glass-menu) opens upwards when there is no room below.'],
            ],
          },
        ],
      },
      {
        title: 'Version 0.2.0',
        body: [
          '28 December 2026. Controls to go on the glass, and docs that change with the light.',
          {
            changes: [
              ['New', '[Glass Button](/docs/glass-button), [Glass Tabs](/docs/glass-tabs), [Glass Menu](/docs/glass-menu), [Glass Dialog](/docs/glass-dialog), [Glass Toast](/docs/glass-toast), [Glass Slider](/docs/glass-slider) and [Glass Switch](/docs/glass-switch).'],
              ['New', 'A scene can give one `look` and `appearance` to every pane inside it.'],
              ['New', 'Docs [for AI agents](/docs/ai), with a skill and a prompt.'],
              ['Improved', '[Glass Pane](/docs/glass-pane) can be any element, with `as`.'],
              ['Improved', 'What a [Glass Window](/docs/glass-window) holds now lines up with its title.'],
              ['Fixed', 'A pane that changes between dark and light now changes all the way.'],
              ['Fixed', 'Text protection no longer falls behind the light on slow devices.'],
            ],
          },
        ],
      },
      {
        title: 'Version 0.1.0',
        body: [
          '28 December 2026. The first glass.',
          {
            changes: [
              ['New', 'The engine: refraction at the rim, frost, a gliding lens, and text that stays readable.'],
              ['New', '[Glass Pane](/docs/glass-pane), [Glass Dock](/docs/glass-dock), [Glass Command](/docs/glass-command) and [Glass Window](/docs/glass-window).'],
              ['New', 'The [glass lab](/lab), where you can try your own picture.'],
            ],
          },
        ],
      },
    ],
  },
]
