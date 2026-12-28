// Everything the docs say. The pages, their Markdown copies and llms.txt are all made from this file.
// Text may use `code` and [links](/docs).

export type Block =
  | string
  | { list: string[] }
  | { code: string; file?: string }
  | { props: [name: string, type: string, what: string][] }
  | { keys: [keys: string, does: string][] }

export type Page = {
  path: string
  title: string
  summary: string
  group: 'Start' | 'Components'
  /** A file in demos/ to show at the top. */
  demo?: string
  /** What the shadcn CLI installs. */
  item?: string
  sections: { title: string; body: Block[] }[]
}

export const REPO = 'https://github.com/HaikalAkif/neoteric-ui'
export const slug = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-')
export const addCommand = (item: string) => `npx shadcn@latest add HaikalAkif/neoteric-ui/${item}`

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

export const pages: Page[] = [
  {
    path: '/docs',
    title: 'Introduction',
    summary: 'Glass surfaces for React that bend what is behind them.',
    group: 'Start',
    sections: [
      {
        title: 'What it is',
        body: [
          'Neoteric UI is a small set of large surfaces: a pane, a dock, a command palette and a window. They are clear in the middle and bend the backdrop at the rim, and a lens inside them glides to what is selected.',
          'You copy the source into your project and own it. The components need React 19 and nothing else.',
          'It is in development. Names and props can still change.',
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
      { title: 'Next', body: ['[Install a component](/docs/installation), or try your own picture in the [glass lab](/lab).'] },
    ],
  },
  {
    path: '/docs/installation',
    title: 'Installation',
    summary: 'One command per component. The files land in your project.',
    group: 'Start',
    sections: [
      {
        title: 'With shadcn',
        body: [
          'In a project that already uses shadcn:',
          { code: addCommand('glass-dock') },
          'The files go to `components/neoteric`. The glass engine comes along the first time.',
        ],
      },
      {
        title: 'Without shadcn',
        body: [
          'The components do not need Tailwind or a `components.json`. This copies all of them into any React project:',
          { code: 'npx degit HaikalAkif/neoteric-ui/src/components/neoteric src/components/neoteric' },
          'The examples import from `@/`. If your project has no such alias, use a relative path instead.',
        ],
      },
      {
        title: 'First pane',
        body: ['Glass needs a scene around it. The scene paints the backdrop, and every pane inside bends it.', { code: SCENE }],
      },
      {
        title: 'Licence',
        body: [
          `Neoteric UI is [MIT](${REPO}/blob/main/LICENSE). The glass is ported from other MIT projects, and their notices are in \`engine/THIRD-PARTY-NOTICES.md\`. Keep that file with the engine.`,
        ],
      },
    ],
  },
  {
    path: '/docs/material',
    title: 'Material',
    summary: 'Four knobs, a dark and a light glass, and text you can read.',
    group: 'Start',
    sections: [
      {
        title: 'The four knobs',
        body: [
          'Every component takes a `look`. Each value runs from 0 to 100. Try them in the [glass lab](/lab), which can copy the settings for you.',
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
        body: ['Set `appearance` to `dark` or `light`. Dark glass has white text and light glass has black text.', 'Inside a pane, use `var(--glass-ink)` for text, `var(--glass-ink-soft)` for quieter text and `var(--glass-line)` for lines, so they follow the appearance.'],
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
      { title: 'Scene', body: ['`paint` draws the backdrop. It gets a 2D context and the size in CSS pixels, and runs again when the size changes or when you pass a new function. Keep the function outside the component, or in `useCallback`.', { code: SCENE }] },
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
          `There is no short example yet. The [silk on the landing page](${REPO}/blob/main/src/home/silk.ts) is a complete one.`,
        ],
      },
    ],
  },
  {
    path: '/docs/glass-pane',
    title: 'Glass Pane',
    summary: 'The base surface. Everything else is built on it.',
    group: 'Components',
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
              ['look', 'Look', 'The [four knobs](/docs/material).'],
              ['appearance', `'dark' | 'light'`, 'Dark by default.'],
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
          'All other props go to the `div`.',
        ],
      },
      { title: 'Fallback', body: [FALLBACK] },
    ],
  },
  {
    path: '/docs/glass-dock',
    title: 'Glass Dock',
    summary: 'A row of an app’s main places. A lens rests on the open one.',
    group: 'Components',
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
    path: '/docs/glass-command',
    title: 'Glass Command',
    summary: 'A command palette. Type to find an action, Enter to run it.',
    group: 'Components',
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
    path: '/docs/glass-window',
    title: 'Glass Window',
    summary: 'A pane with a title that can be moved, and that fits what it holds.',
    group: 'Components',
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
]
