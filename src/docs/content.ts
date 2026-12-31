// Everything the docs say. The pages, their Markdown copies and llms.txt are all made from this file.
// Text may use `code` and [links](/docs).

export type Block =
  | string
  | { list: string[] }
  | { code: string; file?: string }
  /** A page from shows/ that runs, above its own code. */
  | { show: string; file: string }
  /** The same thing for several tools, of which one is shown at a time. */
  | { tabs: { name: string; file: string; code: string; note: string }[]; label: string }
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
  /** The large title, when it says more than the name in the lists. */
  heading?: string
  /** Kept out of search engines, so that it does not stand in for the pages people look for. */
  quiet?: true
  sections: { title: string; body: Block[] }[]
}

export const SITE = 'https://neoteric-ui.haikalakif.com'
/** Off hides the install commands and the links to the repository, for when it is private. */
export const RELEASED: boolean = true
export const REPO = 'https://github.com/HaikalAkif/neoteric-ui'
export const slug = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-')
export const addCommand = (item: string) => `shadcn@latest add HaikalAkif/neoteric-ui/${item}`
export const RUNNERS = { npm: 'npx', pnpm: 'pnpm dlx', yarn: 'yarn dlx', bun: 'bunx --bun' }

/** The scene that an example of the docs is shown in, for assistants. The example is called `Example` in it. */
export const SCENE_AROUND = `'use client'

import { GlassScene } from '@/components/neoteric/glass-scene'

// Draws the backdrop that the glass bends. Keep it outside the component.
const paint = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
  const sky = ctx.createLinearGradient(0, 0, width, height)
  sky.addColorStop(0, '#0b1d2a')
  sky.addColorStop(1, '#d8643a')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, width, height)
}

export default function Page() {
  return (
    <GlassScene paint={paint} style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
      <Example />
    </GlassScene>
  )
}`

/** What an assistant has to know. The docs, the skill and the MCP server all take it from here. */
export const RULES = [
  'Install the files. Never write them again from memory, and do not edit `components/neoteric/engine`: the look depends on exact numbers in it.',
  'Put every component inside one `GlassScene` for the whole page. Without a scene it falls back to CSS glass.',
  'Glass bends only the backdrop of its scene, not other page content. Do not place it over scrolling text.',
  'Keep `paint` outside the component or in `useCallback`, so the backdrop is not painted again on every render.',
  'Set the glass once for the whole app, on the scene: `look={{ frost, tint, refraction, saturation }}` from 0 to 100, `appearance`, and `corners` (0 is square, 1 as designed, 2 twice as round).',
  'Style through props, `className` and `style`. Take text colours from `var(--glass-ink)` and `var(--glass-ink-soft)`.',
  'In Next.js, the file with the scene needs `\'use client\'`.',
  'The text and data in the examples are samples. Write the user’s own.',
]
export const MCP = `${SITE}/mcp`

const PANE_PROPS = 'It also takes the props of [Glass Pane](/docs/glass-pane), such as `look`, `appearance` and `radius`.'

const INSTALL: Page['sections'] = [
  {
    title: 'Install with shadcn',
    body: [
      'In a project that already uses shadcn:',
      { run: addCommand('glass-dock') },
      'The files go to `components/neoteric`. The glass engine comes along the first time.',
    ],
  },
  {
    title: 'Install without shadcn',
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
    title: 'Get started',
    heading: 'Get started with Neoteric UI',
    summary: 'HyperGlass components for React. Add one, put it in a scene, and it bends what is behind it.',
    about: 'Get started with Neoteric UI: add HyperGlass components to a React project with one command, with or without shadcn, and put your first pane on a page.',
    group: 'Start',
    sections: [
      ...INSTALL,
      {
        title: 'First pane',
        body: [
          'Glass needs a scene around it. The scene paints the backdrop, and every pane inside bends it.',
          { show: 'first-pane', file: 'page.tsx' },
          'One scene is enough for a whole page. Next, give it [your own picture](/docs/scenes#a-picture), change [the glass](/docs/material), or pick a component from the [gallery](/gallery).',
        ],
      },
      {
        title: 'The one rule',
        body: [
          'Glass bends only the backdrop of its scene. A web page cannot read the pixels behind an element, so text or pictures that scroll below a pane are not bent.',
          {
            list: [
              'Good for full-screen apps, dashboards, launchers and landing pages with a picture behind them.',
              'Not for a pane over a long article. Plain CSS blur is the better tool there.',
            ],
          },
        ],
      },
      {
        title: 'What you can count on',
        body: [
          {
            list: [
              'The source is copied into your project, and it is yours. It needs React 19 and nothing else.',
              'Text stays readable: each pane measures the colours behind it and adds just enough dark or light. It aims above 4.5:1.',
              'Every component works from the keyboard and respects the reduced motion setting.',
              'Nothing is drawn while nothing moves.',
              'Without WebGL2, the glass is drawn with CSS: blur, tint and a line of light, but no bending. Everything else works the same.',
              'Names and props only change with a new major version, and the [changelog](/changelog) says so when they do.',
            ],
          },
        ],
      },
      LICENCE,
    ],
  },
  {
    path: '/docs/scenes',
    title: 'Scenes and stages',
    summary: 'The backdrop that the glass bends: a still one, or a living one.',
    about: 'Give the glass something to bend: a still backdrop painted on a 2D canvas, a picture, or a moving one painted by a WebGL2 shader.',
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
      {
        title: 'Scene',
        body: [
          {
            props: [
              ['paint', '(ctx, width, height) => void', 'Draws the backdrop on a 2D canvas. The size is in CSS pixels. Required.'],
              ['look', 'Look', 'The [glass](/docs/material) of everything inside.'],
              ['appearance', `'dark' | 'light'`, 'Dark by default.'],
              ['corners', 'number', 'How round everything is: 0 is square, 1 is as designed, 2 is twice as round.'],
              ['detail', 'number', 'Paints the backdrop this many times finer, for glass that magnifies it, such as a [loupe](/docs/glass-loupe).'],
            ],
          },
          '`paint` runs again when the size changes or when you pass a new function. Keep it outside the component or in `useCallback`, or it runs on every render. [Get started](/docs#first-pane) has a whole page with a painted scene.',
        ],
      },
      {
        title: 'A picture',
        body: [
          'Load the picture first, then draw it so that it covers the scene.',
          { show: 'picture', file: 'page.tsx' },
          'A picture from another site needs that site to allow it (CORS). To try your own, drop it into the [glass lab](/lab).',
        ],
      },
      {
        title: 'Stage',
        body: [
          'A stage draws a moving backdrop and all its glass in one canvas.',
          { show: 'stage', file: 'page.tsx' },
          {
            props: [
              ['backdrop', 'LiveBackdrop', 'The fragment shader, and a function that sets its values for each frame. Keep it the same object. Required.'],
              ['onStage', '(stage: Stage) => void', 'Called when the stage is ready. Return a function to clean up.'],
            ],
          },
          'Without WebGL2 a stage paints nothing, so give it a CSS `background` as well.',
          'Panes on a stage must not overlap: the text of the lower one would show through. In a scene they may.',
          ...(RELEASED ? [`For a larger one, see the [silk of the landing page](${REPO}/blob/main/src/home/silk.ts).`] : []),
        ],
      },
    ],
  },
  {
    path: '/docs/material',
    title: 'Material',
    summary: 'HyperGlass has four knobs, a dark and a light side, and text you can read.',
    about: 'The four knobs of HyperGlass: frost, tint, refraction and saturation. Plus dark and light glass, and how text on it is kept readable.',
    group: 'Start',
    sections: [
      {
        title: 'The four knobs',
        body: [
          'HyperGlass is clear in the middle and bent at the rim. This pane sets its own glass, so move the sliders:',
          { show: 'knobs', file: 'page.tsx' },
          {
            props: [
              ['frost', '52', 'Blur of the backdrop. 0 is clear.'],
              ['tint', '50', 'How much of the theme’s tone lies over the backdrop.'],
              ['refraction', '67', 'Thickness of the rim. 0 bends nothing.'],
              ['saturation', '62', '0 keeps the backdrop’s own colours, 100 makes them three times as strong.'],
            ],
          },
          'Each runs from 0 to 100, and the numbers above are the standard glass.',
        ],
      },
      {
        title: 'Your own glass',
        body: [
          'Set it once, on the scene. A component with a `look` or an `appearance` of its own keeps it.',
          {
            code: `<GlassScene
  paint={paint}
  look={{ frost: 34, tint: 14, refraction: 78, saturation: 100 }}
  corners={0.5}
>
  <App />
</GlassScene>`,
            file: 'page.tsx',
          },
          'To find the numbers, press Tune the glass under any preview, such as that of [Glass Dock](/docs/glass-dock), and copy the scene that comes out. The [glass lab](/lab) does the same over your own picture.',
        ],
      },
      {
        title: 'Dark and light',
        body: [
          'Set `appearance` to `dark` or `light`, on one component or on the whole scene. Dark glass has white text and light glass has black text.',
          'Inside a pane, use these colours, so that yours follow it:',
          {
            props: [
              ['--glass-ink', 'colour', 'Text.'],
              ['--glass-ink-soft', 'colour', 'Quieter text.'],
              ['--glass-line', 'colour', 'Lines.'],
            ],
          },
        ],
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
    path: '/docs/ai',
    title: 'For Clankers',
    summary: 'An MCP server, a skill, a prompt and plain text docs, so that your clanker uses the real components.',
    about: 'Give your clanker, the coding agent you use, the real Neoteric UI docs: an MCP server, an installable skill, a ready prompt and llms.txt.',
    group: 'Start',
    sections: [
      {
        title: 'Which one',
        body: [
          {
            list: [
              '[MCP server](/docs/mcp): the best choice when your clanker supports it. It looks up what it needs while it works.',
              'Skill: files in your project. It works without a connection to a server.',
              'Prompt: for a chat window, with nothing to set up.',
            ],
          },
        ],
      },
      { title: 'Skill', body: ['The skill tells a clanker which component fits, how to install it, and the rules below. This adds it to the coding agents you use:', { run: 'skills add HaikalAkif/neoteric-ui' }] },
      {
        title: 'Prompt',
        body: [
          'Or paste this into any clanker:',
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
        title: 'Plain text docs',
        body: [
          { list: ['[llms.txt](/llms.txt) lists every page with one line about it.', '[llms-full.txt](/llms-full.txt) holds all the docs in one file.', 'Every docs page has a Markdown copy: add `.md` to its address, as in [/docs/glass-dock.md](/docs/glass-dock.md).'] },
        ],
      },
      {
        title: 'Rules for clankers',
        body: ['The skill and the [MCP server](/docs/mcp) tell your clanker the same.', { list: RULES }],
      },
    ],
  },
  {
    path: '/docs/mcp',
    title: 'MCP server',
    heading: 'MCP server for Neoteric UI',
    summary: 'Your clanker looks up components, props and examples by itself, instead of guessing them.',
    about: 'Connect Claude Code, Codex, Cursor or VS Code to the Neoteric UI MCP server. It finds HyperGlass components for React and reads their props and examples.',
    group: 'Start',
    badge: 'New',
    sections: [
      {
        title: 'Connect it',
        body: [
          'It is free and needs no account and no key. Choose what you work with:',
          {
            label: 'Assistant',
            tabs: [
              { name: 'Claude Code', file: 'Terminal', code: `claude mcp add --transport http neoteric-ui ${MCP}`, note: 'Run it in your project. Type `/mcp` in Claude Code to see that it is connected.' },
              { name: 'Codex', file: 'Terminal', code: `codex mcp add neoteric-ui --url ${MCP}`, note: 'It then works in all your projects.' },
              { name: 'Cursor', file: '.cursor/mcp.json', code: `{
  "mcpServers": {
    "neoteric-ui": {
      "url": "${MCP}"
    }
  }
}`, note: 'A file in your project. If you have it already, add the server to it.' },
              { name: 'VS Code', file: '.mcp.json', code: `{
  "mcpServers": {
    "neoteric-ui": {
      "type": "http",
      "url": "${MCP}"
    }
  }
}`, note: 'A file in the root of your project. Claude Code reads it as well, so one file can serve a whole team.' },
              { name: 'Other', file: 'address.txt', code: MCP, note: 'Any assistant that speaks MCP over HTTP can use the address. The older transport with a separate event stream (HTTP+SSE) is not supported.' },
            ],
          },
        ],
      },
      {
        title: 'Ask for something',
        body: [
          'Then ask as you would ask a person:',
          { list: ['“Add a glass dock with Files, Photos and Music.”', '“Make a settings page in glass: a few switches and a volume slider.”', '“Why is my glass flat and grey?”'] },
        ],
      },
      {
        title: 'What it can do',
        body: [
          {
            props: [
              ['neoteric_search_components', 'query, kind, limit', 'Finds components by what they do, such as “date picker”, or lists all of them.'],
              ['neoteric_get_component', 'name', 'Everything about one: how to install it, a working example, its scene, props and keys.'],
              ['neoteric_get_guide', 'topic', 'What holds for all of them: `setup`, `scenes`, `material` or `rules`.'],
            ],
          },
          'It answers from these docs, so both always say the same.',
        ],
      },
      {
        title: 'What it cannot do',
        body: ['It only reads. It does not see your files, and it changes nothing: your assistant installs the components itself, with the command it is given. What it is asked is not kept, as the [privacy policy](/privacy) says.'],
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
              ['radius', 'number', 'Corner radius in pixels. 20 by default. The `corners` of the [scene](/docs/scenes) scale it, and from 999 on it is always round.'],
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
    ],
  },
  {
    path: '/docs/glass-dialog',
    title: 'Glass Dialog',
    badge: 'Updated',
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
              ['onClose', '() => void', 'Runs on Escape and on a press that begins outside. Required.'],
              ['title', 'string', 'The question. Required.'],
              ['description', 'ReactNode', 'A line that explains it.'],
              ['children', 'ReactNode', 'The answers, in a row. Give the main one a [tone](/docs/glass-button).'],
            ],
          },
          PANE_PROPS,
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Moves between the answers.'], ['Escape', 'Closes the dialog.']] }] },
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
    ],
  },
  {
    path: '/docs/glass-hover',
    title: 'Glass Hover',
    badge: 'New',
    summary: 'A closer look at a person, a place or a link, before anyone goes there.',
    about: 'A hover card for React: a glass pane with a preview of a person, place or link, for the pointer and the keyboard. Live preview, code and props.',
    group: 'Surfaces',
    demo: 'glass-hover',
    item: 'glass-hover',
    sections: [
      { title: 'Use it for', body: [{ list: ['A few facts about a person or a place that is named in a text.', 'A preview of where a link goes.'] }, 'Not for what everybody has to read: a finger cannot hover. For a few words about a control, use a [tooltip](/docs/glass-tooltip).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['children', 'ReactElement', 'One element that can take the focus, such as a link. Required.'],
              ['card', 'ReactNode', 'What the pane shows. It may hold links and buttons. Inside a paragraph, use only `span`, `a` and the like. Required.'],
              ['label', 'string', 'Names the pane for screen readers. Required.'],
              ['side', '\'top\' | \'bottom\'', 'Where it opens. Below by default, and on the other side where there is no room.'],
              ['width', 'number', 'In pixels. 300 by default.'],
              ['delay', 'number', 'How long the pointer must rest first, in milliseconds. 320 by default.'],
            ],
          },
          'The glass itself is as everywhere: it also takes `look`, `appearance` and `plain`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Opens it at once when the focus comes to the element, and goes on into it.'], ['Escape', 'Closes it.']] }] },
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
    ],
  },
  {
    path: '/docs/glass-expand',
    title: 'Glass Expand',
    summary: 'A card that grows into a window of its own, and goes back to its place.',
    about: 'An expandable card for React that grows into a native dialog from where it stands, with focus, Escape and scrolling done right. Live preview, code and props.',
    group: 'Surfaces',
    demo: 'glass-expand',
    item: 'glass-expand',
    sections: [
      { title: 'Use it for', body: [{ list: ['Cards in a grid with more to say than fits.', 'Details that people look at and then leave again.'] }, 'Not for a page of its own. Use a link, so it can be shared.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['title', 'string', 'Required.'],
              ['children', 'ReactNode', 'Shown on the card, and at the top when it is open.'],
              ['more', 'ReactNode', 'Shown only when it is open. Required.'],
              ['onOpen, onClose', '() => void', 'Run when it opens, and when it is back in its place.'],
            ],
          },
          'It also takes `look`, `appearance`, `radius`, `plain`, `className` and `style`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Enter or Space', 'Opens it.'], ['Escape', 'Closes it.']] }] },
    ],
  },
  {
    path: '/docs/glass-stack',
    title: 'Glass Stack',
    summary: 'Cards in a pile that opens into a list, and closes again.',
    about: 'An expandable card stack for React: a pile that spreads into a list, with cards of any height, one button and full keyboard support. Live preview, code and props.',
    group: 'Surfaces',
    demo: 'glass-stack',
    item: 'glass-stack',
    sections: [
      { title: 'Use it for', body: [{ list: ['A few things that belong together, such as trips, orders or messages.'] }, 'Not for tickets or bank cards that come out one at a time. Use a [wallet](/docs/glass-wallet).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'On the button that opens it. Required.'],
              ['items', '{ id: string, … }[]', 'The first one lies on top. Required.'],
              ['children', '(item) => ReactNode', 'What a card shows. Cards may be of different heights. Required.'],
              ['open', 'boolean', 'Whether it is open. Leave it out, and it keeps that itself.'],
              ['start', 'boolean', 'Whether it is open at first. Off by default.'],
              ['onOpen', '(open: boolean) => void', 'Runs when it opens or closes.'],
            ],
          },
          'It also takes `look`, `appearance` and `plain`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Enter or Space', 'On the button: opens or closes it.'], ['Tab', 'Goes through the cards when it is open.'], ['Escape', 'Closes it.']] }] },
    ],
  },
  {
    path: '/docs/glass-swipe',
    title: 'Glass Swipe',
    badge: 'New',
    summary: 'A row to pull aside for what can be done with it. Pull it all the way, and the outermost action runs.',
    about: 'Swipe actions for React lists: pull a row aside for its actions, or all the way to run one. Works with touch, mouse and keyboard. Live preview, code and props.',
    group: 'Surfaces',
    demo: 'glass-swipe',
    item: 'glass-swipe',
    sections: [
      { title: 'Use it for', body: [{ list: ['Messages, notes and other rows with one or two quick actions.'] }, 'Not as the only way to something rare. Nobody sees the actions until they pull.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['children', 'ReactNode', 'The row. Required.'],
              ['start, end', 'GlassSwipeAction[]', 'What is behind each side: an `id`, a `label`, an `icon` and `onPress`, and `tone: \'danger\'` for red. The outermost one also runs when the row is pulled all the way.'],
            ],
          },
          'It has no glass of its own. Put it in a [pane](/docs/glass-pane).',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Goes through the actions, and opens the row to show the one with the focus.'], ['Enter or Space', 'Runs it.'], ['Escape', 'Closes the row.']] }] },
    ],
  },
  {
    path: '/docs/glass-split',
    title: 'Glass Split',
    badge: 'Updated',
    summary: 'Two panes that share their room. The border between them can be dragged and flicked, and gives way at its limits.',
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
              ['onChange', '(share: number) => void', 'Called with the new share when the border has been moved, for example to remember it.'],
            ],
          },
          'It also takes `look`, `appearance`, `radius` and `plain`. All other props go to the outer element.',
        ],
      },
      { title: 'How it moves', body: ['The border has weight. Let go of it while it moves and it goes on a little. Pulled past `min` or `max` it gives way less and less, the pressed pane bulges, and it springs back. With reduced motion it stops at once.'] },
      { title: 'Keyboard', body: [{ keys: [['← →', 'Move the border, or ↑ ↓ when stacked.'], ['Home, End', 'Go to the smallest or the largest.'], ['Enter', 'Puts it back where it started.']] }] },
    ],
  },
  {
    path: '/docs/glass-header',
    title: 'Glass Header',
    badge: 'New',
    summary: 'The head of a site. Its menus share one pane, which changes its size and place on the way from one to the next.',
    about: 'A glass site header for React with a mega menu that morphs from one section to the next, and a full menu on phones. Live preview, code and props.',
    group: 'Navigation',
    demo: 'glass-header',
    item: 'glass-header',
    sections: [
      { title: 'Use it for', body: [{ list: ['The top of a website, with a few menus.'] }, 'Not for the places of an app. Use a [dock](/docs/glass-dock) or a [sidebar](/docs/glass-sidebar).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['brand', 'ReactNode', 'The name or the mark, at the start. Required.'],
              ['items', 'GlassHeaderItem[]', 'Each has an `id`, a `label` and either an `href` or `links`. A link has a `label` and an `href`, and may have a `detail` and an `icon`. Required.'],
              ['end', 'ReactNode', 'At the end, such as a button.'],
              ['here', 'string', 'The `href` of the open page.'],
              ['onGo', '(href: string, event: MouseEvent) => void', 'For an app with its own router: go there, and call `preventDefault`.'],
            ],
          },
          'The glass itself is as everywhere: it also takes `look`, `appearance` and `plain`. Where it is narrower than 680 pixels, everything goes behind one button.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Goes through the menus and their links.'], ['Enter or Space', 'Opens a menu, or follows a link.'], ['↓', 'Goes from the bar into the open menu.'], ['Escape', 'Closes the menu, and gives the focus back.']] }] },
    ],
  },
  {
    path: '/docs/glass-dock',
    title: 'Glass Dock',
    badge: 'Updated',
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
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Moves to the next button. The lens follows.'], ['← →', 'Move along the dock and around its end.'], ['Home, End', 'Go to the first or last.'], ['Enter or Space', 'Presses it.']] }] },
    ],
  },
  {
    path: '/docs/glass-toolbar',
    title: 'Glass Toolbar',
    badge: 'New',
    summary: 'Small actions side by side. The lens follows the pointer and the keyboard, and what is on stays filled.',
    about: 'A glass toolbar for React with icon buttons, toggles and groups, a lens that follows the pointer, and arrow keys. Live preview, code and props.',
    group: 'Navigation',
    demo: 'glass-toolbar',
    item: 'glass-toolbar',
    sections: [
      { title: 'Use it for', body: [{ list: ['Undo, bold and other actions on what is open.', 'A mix of actions and things that are on or off.'] }, 'Not for one choice out of a few. Use [Glass Segmented](/docs/glass-segmented).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['groups', 'GlassTool[][]', 'Tools in groups, with a line between the groups. Each has an `id`, a `label`, an `icon` and `onPress`. `on` makes it a toggle, `named` shows its label, and `disabled` turns it off. Required.'],
            ],
          },
          'The glass itself is as everywhere: it also takes `look`, `appearance` and `plain`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Enters and leaves the toolbar.'], ['← →', 'Move from one tool to the next, and around.'], ['Home, End', 'Go to the first and the last.'], ['Enter or Space', 'Presses it.']] }] },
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
    ],
  },
  {
    path: '/docs/glass-menu',
    title: 'Glass Menu',
    badge: 'Updated',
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
              ['items', 'GlassMenuItem[]', 'Each has an `id`, a `label` and `onSelect`, and may have a `hint`, an `icon`, a `line` above it and `disabled`. Required.'],
              ['align', "'start' | 'end'", 'The side of the button that the list lines up with. `start` by default.'],
              ['top', 'ReactNode', 'Above the actions, such as what they are for.'],
            ],
          },
          'It also takes the props of [Glass Button](/docs/glass-button).',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Enter, Space or ↓', 'Opens the menu from its button. ↑ opens it at its last action.'], ['A letter', 'Goes to the next action that starts with it.'], ['↑ ↓', 'Move through the list.'], ['Home, End', 'Go to the first or last.'], ['Enter or Space', 'Runs the action.'], ['Escape', 'Closes the menu.']] }] },
    ],
  },
  {
    path: '/docs/glass-context',
    title: 'Glass Context',
    badge: 'New',
    summary: 'Actions for something, at the place of a right click or a long press.',
    about: 'A glass context menu for React: right click, long press or a key opens actions where you are. Live preview, code and props.',
    group: 'Navigation',
    demo: 'glass-context',
    item: 'glass-context',
    sections: [
      { title: 'Use it for', body: [{ list: ['Files, photos and cards with a few actions each.'] }, 'Not as the only way to an action. Offer the same ones in a [menu](/docs/glass-menu) or on the page.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'What the actions are for, such as the name of the photo. Required.'],
              ['items', 'GlassMenuItem[]', 'The same as in [Glass Menu](/docs/glass-menu): `id`, `label` and `onSelect`, and maybe `hint`, `icon`, `line` and `disabled`. Required.'],
              ['children', 'ReactNode', 'What it belongs to. Required.'],
            ],
          },
          'The glass itself is as everywhere: it also takes `look`, `appearance` and `plain`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Shift + F10, or the menu key', 'Opens it.'], ['Enter', 'Opens it when the whole thing has the focus, and runs an action.'], ['↑ ↓', 'Move through the actions.'], ['Escape', 'Closes it, and gives the focus back.']] }] },
    ],
  },
  {
    path: '/docs/glass-user-menu',
    title: 'Glass User Menu',
    summary: 'Who is signed in, and what they can do.',
    about: 'A user menu for React with a picture or initials, the account at the top and a glass lens on the active row. Live preview, code and props.',
    group: 'Navigation',
    demo: 'glass-user-menu',
    item: 'glass-user-menu',
    sections: [
      { title: 'Use it for', body: [{ list: ['The corner of an app, for the account, the plan and signing out.'] }, 'Not for other actions. Use a [menu](/docs/glass-menu).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['name', 'string', 'The first word is shown on the button. Required.'],
              ['items', 'GlassMenuItem[]', 'As for a [menu](/docs/glass-menu). Required.'],
              ['detail', 'string', 'Under the name in the menu, such as an email address or a plan.'],
              ['picture', 'string', 'The address of a picture. Without it, or when it does not load, the first letters of the name are shown.'],
              ['compact', 'boolean', 'Hides the name on the button. Off by default.'],
              ['align', "'start' | 'end'", 'The side of the button that the list lines up with. `end` by default.'],
            ],
          },
          'It also takes the props of [Glass Button](/docs/glass-button).',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Enter, Space or ↓', 'Opens the menu from its button.'], ['↑ ↓', 'Move through the list.'], ['Escape', 'Closes the menu.']] }] },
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
    ],
  },
  {
    path: '/docs/glass-search',
    title: 'Glass Search',
    summary: 'A round button that opens into a search field, and closes when it is left empty.',
    about: 'An expandable search field for React: a glass button that grows into an input, with clear, Escape and form submit. Live preview, code and props.',
    group: 'Navigation',
    demo: 'glass-search',
    item: 'glass-search',
    sections: [
      { title: 'Use it for', body: [{ list: ['Bars with little room, where search is not the main thing.'] }, 'Not where search is the main thing. Use an [input](/docs/glass-input) that is always open.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names the button and the field. Required.'],
              ['value', 'string', 'Required.'],
              ['onChange', '(value: string) => void', 'Required.'],
              ['onSearch', '(value: string) => void', 'Runs on Enter.'],
              ['placeholder', 'string', 'The label by default.'],
              ['width', 'number', 'How wide it opens, in CSS px. 280 by default.'],
            ],
          },
          'It also takes `look`, `appearance` and `plain`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Enter or Space', 'On the button: opens it.'], ['Enter', 'In the field: runs `onSearch`.'], ['Escape', 'Clears the field, and closes it when it is empty.']] }] },
    ],
  },
  {
    path: '/docs/glass-breadcrumbs',
    title: 'Glass Breadcrumbs',
    summary: 'The way back up from a page. A lens follows the pointer, and a long way folds in the middle.',
    about: 'Glass breadcrumbs for React that fold long paths in the middle, with icons, and the current page marked for screen readers. Live preview, code and props.',
    group: 'Navigation',
    badge: 'Updated',
    demo: 'glass-breadcrumbs',
    item: 'glass-breadcrumbs',
    sections: [
      { title: 'Use it for', body: [{ list: ['Pages that are three or more levels deep.'] }, 'Not for the steps of a form.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['items', 'GlassCrumb[]', 'Each has a `label` with an `href` or an `onPress`, and may have an `icon`. The last one is the page itself. Required.'],
              ['max', 'number', 'With more levels than this, those in the middle fold into one button that brings them out. All of them show by default.'],
              ['label', 'string', 'Names it for screen readers. `Breadcrumbs` by default.'],
            ],
          },
          PANE_PROPS,
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Moves through the levels.'], ['Enter', 'Goes to one, or brings out those that are folded.']] }] },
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
    ],
  },
  {
    path: '/docs/glass-bloom',
    title: 'Glass Bloom',
    badge: 'New',
    summary: 'One round button whose actions bud off around it. Press and choose, or hold, slide to one and let go.',
    about: 'A floating action button for React whose glass actions spring out in an arc. Press, or hold and slide to one. Live preview, code and props.',
    group: 'Navigation',
    demo: 'glass-bloom',
    item: 'glass-bloom',
    sections: [
      { title: 'Use it for', body: [{ list: ['Adding one of a few things, from a corner of a phone screen.'] }, 'Not for more than six actions. Use a [menu](/docs/glass-menu).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['items', 'GlassBloomItem[]', 'Three to six, each with an `id`, a `label`, an `icon` and `onSelect`. Required.'],
              ['to', '\'top\' | \'top-left\' | \'top-right\'', 'Where they go: around the top, or into a corner. `top` by default.'],
              ['icon', 'ReactNode', 'The sign on the button. A plus that turns if left out.'],
            ],
          },
          'The glass itself is as everywhere: it also takes `look`, `appearance` and `plain`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Enter or Space', 'Opens it, and runs an action.'], ['Arrow keys', 'Move from one action to the next.'], ['Escape', 'Closes it, and gives the focus back.']] }] },
    ],
  },
  {
    path: '/docs/glass-steps',
    title: 'Glass Steps',
    badge: 'New',
    summary: 'Where someone is on the way through a few steps. The line fills, and the lens rests on the open one.',
    about: 'A progress stepper for React that shows which step is open and which are done, and fits a phone. Live preview, code and props.',
    group: 'Navigation',
    demo: 'glass-steps',
    item: 'glass-steps',
    sections: [
      { title: 'Use it for', body: [{ list: ['A booking, an order or a form in a few parts.'] }, 'Not for a small number to change. That is [Glass Stepper](/docs/glass-stepper).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['steps', 'GlassStep[]', 'Each has an `id` and a `label`, and may have a `detail`. Required.'],
              ['at', 'number', 'Which one is open, from 0. The number of steps when all are done. Required.'],
              ['onGo', '(step: number) => void', 'Lets people go back to a step that is done.'],
            ],
          },
          'The glass itself is as everywhere: it also takes `look`, `appearance` and `plain`. Where the names do not fit, only the open one is shown.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Goes through the steps that are done.'], ['Enter or Space', 'Goes back to one.']] }] },
    ],
  },
  {
    path: '/docs/glass-form',
    title: 'Glass Form',
    summary: 'A form from a list of fields. It says what is wrong beside each one, and goes to the first.',
    about: 'A form component for React from a list of fields, with checks, errors beside each field, server errors and a send button that waits. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-form',
    item: 'glass-form',
    sections: [
      { title: 'Use it for', body: [{ list: ['Contact, booking and sign-up forms.'] }, 'Not for a form with its own layout. Put the [inputs](/docs/glass-input) in a pane yourself.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['title', 'string', 'Required.'],
              ['fields', 'GlassFormField[]', 'What to fill in. Required.'],
              ['onSend', '(values) => void | errors', 'Sends it. It may be a promise. Required.'],
              ['detail', 'ReactNode', 'Under the title.'],
              ['start', 'Record<string, string>', 'What the fields are filled with at first.'],
              ['send, sent', 'string', 'What the button says, and what it says afterwards. `Send` and `Sent` by default.'],
            ],
          },
          'It also takes `look`, `appearance` and `plain`.',
        ],
      },
      {
        title: 'A field',
        body: [
          {
            props: [
              ['name', 'string', 'Its name in the values. Required.'],
              ['label', 'string', 'Required.'],
              ['type', 'string', '`text`, `email`, `tel`, `url`, `number`, `textarea`, `select` or `checkbox`. `text` by default.'],
              ['required', 'boolean', 'Off by default, and then the label says that it is optional.'],
              ['options', 'GlassOption[]', 'For a select.'],
              ['minLength, maxLength', 'number', 'The fewest and the most characters.'],
              ['check', '(value, all) => string | undefined', 'What is wrong with a value, or nothing when it is fine.'],
              ['hint, placeholder, autoComplete', 'string', 'As for an [input](/docs/glass-input).'],
            ],
          },
        ],
      },
      { title: 'Errors from a server', body: ['Give them back from `onSend` by the name of a field, such as `{ email: \'This one is taken\' }`, and they are shown there. If the promise is rejected, the button says that it was not sent, and a press tries again.'] },
      { title: 'Keyboard', body: [{ keys: [['Enter', 'In a line of text: sends the form.'], ['Tab', 'Goes through the fields.']] }] },
    ],
  },
  {
    path: '/docs/glass-button',
    title: 'Glass Button',
    badge: 'Updated',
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
              ['tone', "'strong' | 'danger'", '`strong` fills it, for the one main action of a place. `danger` is red, for what cannot be undone. An outline or plain glass if left out.'],
              ['radius', 'number', 'Corner radius in pixels. 24 by default.'],
            ],
          },
          'All other props go to the `button`, such as `onClick` and `disabled`. With `aria-disabled` it looks off but keeps the keyboard’s place.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Enter or Space', 'Presses it.']] }] },
    ],
  },
  {
    path: '/docs/glass-action',
    title: 'Glass Action',
    summary: 'A button for work that takes a moment. It turns, then says whether it worked.',
    about: 'A loading button for React: give it a promise, and it shows an icon, a spinner, then success or an error. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-action',
    item: 'glass-action',
    sections: [
      { title: 'Use it for', body: [{ list: ['Saving, sending and other work that takes a moment.'] }, 'Not for what happens at once. Use a [button](/docs/glass-button).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['children', 'ReactNode', 'What it does. Required.'],
              ['onPress', '() => Promise', 'Does the work. The button waits for the promise, and fails when it is rejected.'],
              ['icon', 'ReactNode', 'Before the text.'],
              ['busy, done, failed', 'ReactNode', 'What it says while it works, when it has worked, and when it has not. `Working`, `Done` and `Try again` by default.'],
              ['state', "'idle' | 'busy' | 'done' | 'failed'", 'Sets the state from outside.'],
            ],
          },
          'It also takes the props of [Glass Button](/docs/glass-button).',
        ],
      },
      { title: 'What it says', body: ['While it works, it takes no more presses but keeps the focus. After success it goes back by itself. After a failure it stays as it is until it is pressed again. Screen readers hear each change.'] },
      { title: 'Keyboard', body: [{ keys: [['Enter or Space', 'Does it, or tries again.']] }] },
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
    ],
  },
  {
    path: '/docs/glass-confirm',
    title: 'Glass Confirm',
    badge: 'New',
    summary: 'A button that grows into a question, and asks it in its own place instead of over the page.',
    about: 'A confirm button for React that grows into “Are you sure?”, waits for the work, then offers to undo it. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-confirm',
    item: 'glass-confirm',
    sections: [
      { title: 'Use it for', body: [{ list: ['Deleting or leaving, where a [dialog](/docs/glass-dialog) would be too much.'] }, 'Not for what cannot be brought back and costs a lot. Use [Glass Hold](/docs/glass-hold) or a dialog with the consequences.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['children', 'ReactNode', 'What the button says. Required.'],
              ['ask', 'string', 'The question, such as “Delete 3 photos?”. Required.'],
              ['onConfirm', '() => Promise', 'Does it. The button waits for the promise, and says so when it is rejected. Required.'],
              ['onUndo', '() => void', 'Shows a way back for five seconds.'],
              ['yes, no, done, failed', 'string', 'The words of each state. `Delete`, `Keep`, `Deleted` and `It did not work` by default.'],
              ['icon', 'ReactNode', 'Before the text.'],
              ['disabled', 'boolean', 'Turns it off.'],
            ],
          },
          'The glass itself is as everywhere: it also takes `look`, `appearance` and `plain`. Inside a pane it is an outline on that pane’s glass.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Enter or Space', 'Asks. The focus goes to the answer that changes nothing.'], ['Tab', 'Goes to the other answer.'], ['Escape', 'Takes the question back.']] }] },
    ],
  },
  {
    path: '/docs/glass-slide',
    title: 'Glass Slide',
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
    ],
  },
  {
    path: '/docs/glass-input',
    title: 'Glass Input',
    badge: 'Updated',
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
              ['start, end', 'ReactNode', 'Before the text, such as a unit, and at the end of the field, such as a button.'],
              ['below', 'ReactNode', 'Under the text and the hint.'],
            ],
          },
          'All other props go to the `input`, such as `type`, `value` and `onChange`. It also takes `look` and `appearance`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Goes to the field.']] }] },
    ],
  },
  {
    path: '/docs/glass-edit',
    title: 'Glass Edit',
    badge: 'New',
    summary: 'Text to change where it stands. It takes the size and the weight of the text around it.',
    about: 'Inline editing for React: press a title, change it in place, Enter to keep it and Escape to leave it. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-edit',
    item: 'glass-edit',
    sections: [
      { title: 'Use it for', body: [{ list: ['Names of trips, files and boards.'] }, 'Not for a form with many fields. Use [Glass Input](/docs/glass-input).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'What the text is, such as “Name of the trip”. Required.'],
              ['value', 'string', 'The text. Required.'],
              ['onChange', '(value: string) => void', 'Called when it is kept, and only if it is different. Required.'],
              ['placeholder', 'string', 'Shown while there is no text.'],
              ['empty', 'boolean', 'Lets an empty text be kept. Otherwise the old one comes back.'],
              ['maxLength', 'number', 'The most characters.'],
            ],
          },
          'It has no glass of its own. Put it in a [pane](/docs/glass-pane).',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Enter or Space', 'Starts to change it.'], ['Enter', 'Keeps it.'], ['Escape', 'Leaves it as it was.']] }] },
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
    ],
  },
  {
    path: '/docs/glass-money',
    title: 'Glass Money',
    summary: 'An amount of money. It is grouped while it is typed, and the cursor stays where it was.',
    about: 'A currency input for React that groups thousands while typing and keeps the cursor in place, for any currency and language. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-money',
    item: 'glass-money',
    sections: [
      { title: 'Use it for', body: [{ list: ['Prices, budgets and transfers.'] }, 'Not for a small count. Use a [stepper](/docs/glass-stepper).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names the field. Required.'],
              ['value', 'number | null', 'Null while there is nothing in it. Required.'],
              ['onChange', '(value: number | null) => void', 'Required.'],
              ['currency', 'string', 'Such as `MYR`, which is the default. It sets the sign and how many digits follow the point.'],
              ['locale', 'string', 'Such as `ms-MY`. The visitor’s own by default.'],
              ['name', 'string', 'Sends the plain number with a form.'],
              ['hint, error', 'string', 'As for an [input](/docs/glass-input).'],
            ],
          },
          'It also takes `look`, `appearance` and `plain`. Inside a pane it is an outline on that pane’s glass.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Numbers', 'Fill it in.'], ['Backspace', 'Takes away the digit before the cursor.']] }] },
    ],
  },
  {
    path: '/docs/glass-password',
    title: 'Glass Password',
    summary: 'A password that can be looked at, with its rules ticked off while it is typed.',
    about: 'A password field for React with show and hide, live rules, a strength bar and a Caps Lock warning. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-password',
    item: 'glass-password',
    sections: [
      { title: 'Use it for', body: [{ list: ['Signing in, and choosing a new password.'] }, 'Not for codes from a message. Use a [code field](/docs/glass-code).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names the field. Required.'],
              ['value', 'string', 'Required.'],
              ['onChange', '(value: string) => void', 'Required.'],
              ['rules', '{ label, test }[]', 'What a new one must have. Leave it out for signing in.'],
              ['hint, error', 'string', 'As for an [input](/docs/glass-input).'],
            ],
          },
          'It also takes `look`, `appearance` and `plain`. Inside a pane it is an outline on that pane’s glass.',
        ],
      },
      { title: 'Check it again', body: ['The rules help people while they type. A server must still check every password that it gets.'] },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Goes to the field, then to the button that shows it.']] }] },
    ],
  },
  {
    path: '/docs/glass-code',
    title: 'Glass Code',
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
              ['length', 'number', 'How many characters it has. 6 by default.'],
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
    ],
  },
  {
    path: '/docs/glass-tags',
    title: 'Glass Tags',
    summary: 'Words to add one by one. Enter or a comma adds one, and Backspace takes the last away.',
    about: 'A tag input for React with suggestions, pasted lists, a limit and no doubles, announced to screen readers. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-tags',
    item: 'glass-tags',
    sections: [
      { title: 'Use it for', body: [{ list: ['Names, topics and labels that people make up themselves.'] }, 'Not for choosing from a fixed list. Use [chips](/docs/glass-chips).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names the field. Required.'],
              ['value', 'string[]', 'Required.'],
              ['onChange', '(value: string[]) => void', 'Required.'],
              ['suggestions', 'string[]', 'Words that the browser offers while typing.'],
              ['max', 'number', 'The most there may be.'],
              ['placeholder', 'string', '`Add one` by default.'],
              ['hint, error', 'string', 'As for an [input](/docs/glass-input).'],
              ['name', 'string', 'Sends each of them with a form.'],
              ['disabled', 'boolean', 'Off by default.'],
            ],
          },
          'It also takes `look`, `appearance` and `plain`. Inside a pane it is an outline on that pane’s glass.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Enter or a comma', 'Adds the word.'], ['Backspace', 'In an empty field: takes the last one away.']] }] },
    ],
  },
  {
    path: '/docs/glass-select',
    title: 'Glass Select',
    badge: 'Updated',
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
              ['hint, error', 'string', 'A line of help, and what is wrong, which takes its place.'],
              ['name', 'string', 'Sends the value with a form.'],
              ['disabled', 'boolean', 'Off by default.'],
            ],
          },
          'It also takes `look` and `appearance`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Enter, Space, ↑ or ↓', 'Opens the list.'], ['↑ ↓', 'Move through the list.'], ['Home, End', 'Go to the first or last.'], ['Letters', 'Go to the option that starts with them.'], ['Enter, Space or Tab', 'Takes the option.'], ['Escape', 'Closes the list and changes nothing.']] }] },
    ],
  },
  {
    path: '/docs/glass-picks',
    title: 'Glass Picks',
    badge: 'New',
    summary: 'Several choices from a list. It stays open while they are ticked, and the field says what was taken.',
    about: 'A multi select for React: tick several options in one glass list, with a count, a limit and form support. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-picks',
    item: 'glass-picks',
    sections: [
      { title: 'Use it for', body: [{ list: ['Interests, languages and other lists where more than one may apply.'] }, 'For one choice, use [Glass Select](/docs/glass-select). For words of one’s own, use [Glass Tags](/docs/glass-tags).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['options', 'GlassOption[]', 'Each has a `value` and a `label`, and may be `disabled`. Required.'],
              ['value', 'string[]', 'The chosen ones. Required.'],
              ['onChange', '(value: string[]) => void', 'Called on each tick. Required.'],
              ['max', 'number', 'The most that can be chosen.'],
              ['placeholder', 'string', 'Shown while nothing is chosen.'],
              ['name', 'string', 'Sends the values with a form, one after the other.'],
              ['disabled', 'boolean', 'Turns it off.'],
            ],
          },
          'The glass itself is as everywhere: it also takes `look`, `appearance` and `plain`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['↓ or Enter', 'Opens the list.'], ['↑ ↓', 'Move through it.'], ['Enter or Space', 'Ticks an option. The list stays open.'], ['A letter', 'Goes to the next option that starts with it.'], ['Escape', 'Closes it.']] }] },
    ],
  },
  {
    path: '/docs/glass-combobox',
    title: 'Glass Combobox',
    badge: 'Updated',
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
              ['error', 'string', 'What is wrong. It takes the place of the hint.'],
              ['name', 'string', 'Sends the value with a form.'],
            ],
          },
          'It also takes `look` and `appearance`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Letters', 'Filter the list.'], ['↑ ↓', 'Open the list and move through it.'], ['Enter', 'Takes the option.'], ['Escape', 'Closes the list and brings back the chosen one.']] }] },
    ],
  },
  {
    path: '/docs/glass-checkbox',
    title: 'Glass Checkbox',
    badge: 'Updated',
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
              ['error', 'string', 'What is wrong. It takes the place of the second line.'],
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
    path: '/docs/glass-options',
    title: 'Glass Options',
    badge: 'New',
    summary: 'One choice out of a few that need a line of explanation. The lens moves from card to card.',
    about: 'Radio cards for React: options with a title, a detail and a price, and a glass lens that moves to the chosen one. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-options',
    item: 'glass-options',
    sections: [
      { title: 'Use it for', body: [{ list: ['Ways to travel, to pay or to send.', 'Plans with a price each.'] }, 'Not for one or two words each. Use [Glass Segmented](/docs/glass-segmented).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['options', 'GlassOptionCard[]', 'Each has a `value` and a `label`, and may have a `detail`, an `end` such as a price, an `icon` and `disabled`. Required.'],
              ['value', 'string | null', 'The chosen one. Required.'],
              ['onChange', '(value: string) => void', 'Called with the new one. Required.'],
              ['width', 'number', 'The narrowest a card may be. More of them stand side by side where there is room. 220 by default.'],
              ['name', 'string', 'Sends the value with a form.'],
            ],
          },
          'The glass itself is as everywhere: it also takes `look`, `appearance` and `plain`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Goes to the chosen card.'], ['Arrow keys', 'Choose the next one.']] }] },
    ],
  },
  {
    path: '/docs/glass-rating',
    title: 'Glass Rating',
    badge: 'New',
    summary: 'Stars to give. They rise one after the other on the way to the one that is meant.',
    about: 'A star rating input for React with words for each star, half values for results, and full keyboard support. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-rating',
    item: 'glass-rating',
    sections: [
      { title: 'Use it for', body: [{ list: ['Asking how something was.', 'Showing what others gave, with parts of a star.'] }] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['value', 'number', '0 while there is none. Required.'],
              ['onChange', '(value: number) => void', 'Leave it out to only show a value, which may lie between two stars.'],
              ['max', 'number', '5 by default.'],
              ['words', 'string[]', 'What each star means, shown beside them.'],
              ['name', 'string', 'Sends the value with a form.'],
              ['disabled', 'boolean', 'Turns it off.'],
            ],
          },
          'It has no glass of its own. Put it in a [pane](/docs/glass-pane).',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['← →', 'Choose fewer or more stars.'], ['Tab', 'Enters and leaves it.']] }] },
    ],
  },
  {
    path: '/docs/glass-chips',
    title: 'Glass Chips',
    summary: 'Short words to turn on and off, for example to narrow a list.',
    about: 'A chip group for React to filter by one or several choices, with pressed states that screen readers understand. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-chips',
    item: 'glass-chips',
    sections: [
      { title: 'Use it for', body: [{ list: ['Filters over a list, where several can be on.'] }, 'Not where one must always be chosen. Use a [segmented control](/docs/glass-segmented).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['options', 'GlassChip[]', 'Each has a `value` and a `label`, and may have an `icon` and `disabled`. Required.'],
              ['value', 'string[]', 'The chosen ones. Required.'],
              ['onChange', '(value: string[]) => void', 'Required.'],
              ['single', 'boolean', 'Only one at a time. Off by default.'],
            ],
          },
          'It also takes `look`, `appearance` and `plain`. Inside a pane it is an outline on that pane’s glass.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Goes through the chips.'], ['Enter or Space', 'Turns one on or off.']] }] },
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
    ],
  },
  {
    path: '/docs/glass-switch',
    title: 'Glass Switch',
    badge: 'Updated',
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
    badge: 'Updated',
    summary: 'A value on a line that gives way when it is pulled past its end, for use inside a pane.',
    about: 'An elastic slider for React on the native range input: it stretches past its ends and springs back. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-slider',
    item: 'glass-slider',
    sections: [
      { title: 'Use it for', body: [{ list: ['Values where the feel matters more than the number, such as volume.', 'A few set steps, such as a charge limit of 80, 85 or 90%, with `marks`.'] }, 'Not for exact numbers. Use a number field.'] },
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
              ['marks', 'boolean | number[]', 'Dots and values under the line. `true` puts one at every step, and a list only at its values.'],
            ],
          },
        ],
      },
      { title: 'Marks', body: ['With `step` the knob stops only at the steps, and `marks` shows them. Press a mark to go there. Up to about six fit on a phone. For more, give a list, such as `marks={[0, 50, 100]}`.'] },
      { title: 'By hand', body: ['Pull past an end, and the line stretches after your hand and springs back when you let go. The value stays at its end. It keeps still for people who ask for less motion.'] },
      { title: 'Keyboard', body: [{ keys: [['← →', 'Change the value by one step.'], ['Home, End', 'Go to the lowest or highest.']] }] },
    ],
  },
  {
    path: '/docs/glass-range',
    title: 'Glass Range',
    badge: 'Updated',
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
    path: '/docs/glass-ruler',
    title: 'Glass Ruler',
    badge: 'New',
    summary: 'A tape of lines to pull along under a lens. Throw it and it runs on, then lands on a line.',
    about: 'A ruler slider for React: pull or throw a tape of ticks under a glass lens, with momentum and snapping. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-ruler',
    item: 'glass-ruler',
    sections: [
      { title: 'Use it for', body: [{ list: ['A weight, a height or a depth, where the exact value matters.'] }, 'Not for a rough level. Use [Glass Slider](/docs/glass-slider).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['value', 'number', 'Required.'],
              ['onChange', '(value: number) => void', 'Called for each line that passes under the lens. Required.'],
              ['min, max, step', 'number', '0, 100 and 1 by default.'],
              ['major', 'number', 'A long line and a number at every so many steps. 10 by default.'],
              ['format', '(value: number) => string', 'The value as it is shown and read aloud.'],
              ['mark', '(value: number) => string', 'The numbers on the tape.'],
              ['disabled', 'boolean', 'Turns it off.'],
            ],
          },
          'The glass itself is as everywhere: it also takes `look`, `appearance` and `plain`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Arrow keys', 'Move by one line.'], ['Page Up, Page Down', 'Move by one long line.'], ['Home, End', 'Go to the ends.']] }] },
    ],
  },
  {
    path: '/docs/glass-histogram',
    title: 'Glass Histogram',
    badge: 'New',
    summary: 'A range over what there is to find in it. The bars inside light up, and those outside step back.',
    about: 'A price range slider with a histogram for React: see how much there is before you filter. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-histogram',
    item: 'glass-histogram',
    sections: [
      { title: 'Use it for', body: [{ list: ['A filter for prices, dates or sizes, where people want to know what they leave out.'] }] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'What the range is of. Required.'],
              ['values', 'number[]', 'Every value there is, such as all the prices. Required.'],
              ['value', '[number, number]', 'The lower and the upper end. Required.'],
              ['onChange', '(value: [number, number]) => void', 'Called with both ends. Required.'],
              ['min, max', 'number', 'The lowest and the highest value if left out.'],
              ['bars', 'number', '24 by default.'],
              ['count', '(n: number) => string', 'What is said about how many there are inside.'],
            ],
          },
          'It also takes `step`, `gap`, `format`, `names` and `disabled`, as [Glass Range](/docs/glass-range) does. It has no glass of its own. Put it in a [pane](/docs/glass-pane).',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Goes from one end to the other.'], ['← →', 'Move it by a step.']] }] },
    ],
  },
  {
    path: '/docs/glass-dial',
    title: 'Glass Dial',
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
    path: '/docs/glass-quantity',
    title: 'Glass Quantity',
    badge: 'New',
    summary: 'A button that adds one, and grows into less and more around the number. The plus stays under the finger.',
    about: 'An add to cart button for React that turns into a quantity stepper with rolling digits. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-quantity',
    item: 'glass-quantity',
    sections: [
      { title: 'Use it for', body: [{ list: ['A shop, a menu or a packing list, where most things are at nought.'] }, 'Not for a number that is always there. Use [Glass Stepper](/docs/glass-stepper).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'On the button while there is none, such as “Add”. Required.'],
              ['name', 'string', 'What is counted, for screen readers. Required.'],
              ['value', 'number', 'How many. Required.'],
              ['onChange', '(value: number) => void', 'Called with the new number. Required.'],
              ['max', 'number', '99 by default.'],
              ['disabled', 'boolean', 'Turns it off.'],
            ],
          },
          'The glass itself is as everywhere: it also takes `look`, `appearance` and `plain`. Inside a pane it is an outline on that pane’s glass.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Enter or Space', 'Adds or takes away one. The focus stays on the plus when the last one is removed.']] }] },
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
    ],
  },
  {
    path: '/docs/glass-dates',
    title: 'Glass Dates',
    badge: 'New',
    summary: 'From one day to another. One month, or two where there is room, with the days between drawn as one band.',
    about: 'A date range picker for React with one or two months, days that are taken, and the number of nights. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-dates',
    item: 'glass-dates',
    sections: [
      { title: 'Use it for', body: [{ list: ['A stay, a trip or a report over some time.'] }, 'Not for a single day. Use [Glass Calendar](/docs/glass-calendar).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['value', '{ from: Date | null, to: Date | null }', 'Required.'],
              ['onChange', '(value) => void', 'Called with the first day, and again with both. Required.'],
              ['months', '1 | 2', 'Two stand side by side where there is room for them. 1 by default.'],
              ['min, max', 'Date', 'The first and the last day that can be taken.'],
              ['taken', '(day: Date) => boolean', 'Days that cannot be taken. A stay cannot run over them.'],
              ['nights', '(n: number) => string', 'What the length is called.'],
              ['weekStart', 'number', '0 is Sunday. 1 by default.'],
              ['locale', 'string', 'Such as `ms-MY`. The visitor’s own by default.'],
            ],
          },
          'The glass itself is as everywhere: it also takes `look`, `appearance` and `plain`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Arrow keys', 'Move by a day or a week.'], ['Home, End', 'Go to the start and the end of the week.'], ['Page Up, Page Down', 'Go to another month.'], ['Enter or Space', 'Takes the day.']] }] },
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
    ],
  },
  {
    path: '/docs/glass-color',
    title: 'Glass Color',
    badge: 'Updated',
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
    ],
  },
  {
    path: '/docs/glass-drop',
    title: 'Glass Drop',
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
    ],
  },
  {
    path: '/docs/glass-signature',
    title: 'Glass Signature',
    badge: 'New',
    summary: 'A place to sign with a finger, a pen or a mouse. Whoever cannot draw can write their name instead.',
    about: 'A signature pad for React with ink that thins as you go faster, undo, a typed alternative and SVG output. Live preview, code and props.',
    group: 'Forms',
    demo: 'glass-signature',
    item: 'glass-signature',
    sections: [
      { title: 'Use it for', body: [{ list: ['An agreement, a delivery or a rental.'] }, 'A drawing alone proves little. What makes a signature binding depends on your country and your process.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['onChange', '(svg: string | null) => void', 'Gets the signature as the text of an SVG picture after each stroke, or null when it is empty.'],
              ['hint', 'string', 'Under the line while it is empty. `Sign here` by default.'],
            ],
          },
          'The glass itself is as everywhere: it also takes `look`, `appearance` and `plain`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Goes to Undo, Clear and Type it.'], ['Enter or Space', 'Presses it. Type it opens a field for the name.']] }] },
    ],
  },
  {
    path: '/docs/glass-metric',
    title: 'Glass Metric',
    badge: 'New',
    summary: 'One number that matters. Its digits roll when it changes, and a small line says how it got there.',
    about: 'A metric card for React with rolling digits, the change in percent and a sparkline. Live preview, code and props.',
    group: 'Data',
    demo: 'glass-metric',
    item: 'glass-metric',
    sections: [
      { title: 'Use it for', body: [{ list: ['The top of a dashboard, three or four side by side.'] }, 'Not for a whole history. Use [Glass Line](/docs/glass-line).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'What is counted. Required.'],
              ['value', 'number', 'Required.'],
              ['format', '(value: number) => string', 'The value as it is shown.'],
              ['change', 'number', 'As a share: 0.12 is 12% more.'],
              ['lessIsBetter', 'boolean', 'For a waiting time or a cost.'],
              ['since', 'string', 'Such as “than last week”.'],
              ['trend', 'number[]', 'The way it went, oldest first.'],
            ],
          },
          'The glass itself is as everywhere: it also takes `look`, `appearance` and `plain`.',
        ],
      },
      { title: 'Keyboard', body: ['There is nothing to press.'] },
    ],
  },
  {
    path: '/docs/glass-table',
    title: 'Glass Table',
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
    ],
  },
  {
    path: '/docs/glass-tree',
    title: 'Glass Tree',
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
    ],
  },
  {
    path: '/docs/glass-tree-table',
    title: 'Glass Tree Table',
    summary: 'A table whose rows hold more rows.',
    about: 'A tree table for React with nested rows, sorting within each level and full arrow key moves. Live preview, code and props.',
    group: 'Data',
    demo: 'glass-tree-table',
    item: 'glass-tree-table',
    sections: [
      { title: 'Use it for', body: [{ list: ['Costs, parts and other sums that are made of smaller ones.'] }, 'Not for rows of one level. Use a [table](/docs/glass-table).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Shown above the table, and names it. Required.'],
              ['columns', 'GlassTableColumn[]', 'As for a [table](/docs/glass-table). The first one is set in by its level. Required.'],
              ['rows', '{ id, items?, … }[]', 'A row may have `items`, which are rows too. Required.'],
              ['sort', '{ key, down? }', 'The column it is in order of at first. Rows stay with what holds them.'],
              ['open', 'string[]', 'The ids that are open at first.'],
              ['empty', 'ReactNode', 'Shown when there are no rows.'],
            ],
          },
          'It also takes `look`, `appearance` and `plain`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['↑ ↓', 'Move through the rows.'], ['→', 'Opens a row, or goes to the first one in it.'], ['←', 'Closes it, or goes to what holds it.'], ['Home, End', 'Go to the first or the last.'], ['Enter or Space', 'Opens or closes it.']] }] },
    ],
  },
  {
    path: '/docs/glass-sortable',
    title: 'Glass Sortable',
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
    ],
  },
  {
    path: '/docs/glass-timeline',
    title: 'Glass Timeline',
    badge: 'Updated',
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
    ],
  },
  {
    path: '/docs/glass-activity',
    title: 'Glass Activity',
    summary: 'What happened, one after the other, and what is still to come.',
    about: 'An activity timeline for React with done, current, failed and coming steps, and a glass lens on what goes on now. Live preview, code and props.',
    group: 'Data',
    demo: 'glass-activity',
    item: 'glass-activity',
    sections: [
      { title: 'Use it for', body: [{ list: ['An order, a delivery or a booking on its way.', 'What was done to a document, and when.'] }, 'Not for a day of appointments. Use a [timeline](/docs/glass-timeline).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Shown at the top, and names it. Required.'],
              ['items', 'GlassActivityItem[]', 'Each has an `id` and a `title`, and may have a `detail`, a `time`, a `state` and an `icon`. Required.'],
            ],
          },
          'It also takes `look`, `appearance` and `plain`.',
        ],
      },
      { title: 'States', body: ['`done` is the default. The others are `now`, `ahead` and `failed`. Use `now` for one only, because the lens rests on it.'] },
    ],
  },
  {
    path: '/docs/glass-heatmap',
    title: 'Glass Heatmap',
    badge: 'New',
    summary: 'Many days at once, one square each. The lens goes to the day that is looked at.',
    about: 'A calendar heatmap for React, like the one on a GitHub profile, with a glass lens, arrow keys and month names. Live preview, code and props.',
    group: 'Data',
    demo: 'glass-heatmap',
    item: 'glass-heatmap',
    sections: [
      { title: 'Use it for', body: [{ list: ['Dives, visits or workouts over half a year or more.'] }, 'Not for exact numbers. They are only there one at a time.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['to', 'Date', 'The last day. Required.'],
              ['values', 'number[]', 'One for each day up to `to`, oldest first. Required.'],
              ['format', '(value: number) => string', 'A day in words, such as “3 dives”.'],
              ['weekStart', 'number', '0 is Sunday. 1 by default.'],
              ['locale', 'string', 'The visitor’s own by default.'],
              ['color', 'string', 'Any CSS colour.'],
            ],
          },
          'The glass itself is as everywhere: it also takes `look`, `appearance` and `plain`. Where it is wider than its place, it scrolls, and starts with the newest days.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['↑ ↓', 'Go by a day.'], ['← →', 'Go by a week.'], ['Home, End', 'Go to the first and the last day.']] }] },
    ],
  },
  {
    path: '/docs/glass-line',
    title: 'Glass Line',
    summary: 'A line chart. The lens stands on the place that is looked at.',
    about: 'A line chart for React without a chart library: a glass lens as crosshair, all values at once, arrow keys and a table view. Live preview, code and props.',
    group: 'Data',
    demo: 'glass-line',
    item: 'glass-line',
    sections: [
      { title: 'Use it for', body: [{ list: ['How one to six things changed over time.'] }, 'Not for parts of a whole. Use a [donut](/docs/glass-donut).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Shown at the top, and names it. Required.'],
              ['points', 'string[]', 'The places along the bottom, such as months. Required.'],
              ['series', 'GlassLineSeries[]', 'Up to six. Each has an `id`, a `label` and its `values`, one for each point, and may have a `color`. Null leaves a gap. Required.'],
              ['format', '(value: number) => string', 'A value as it is shown.'],
              ['height', 'number', 'Height of the lines alone, in CSS px. 200 by default.'],
              ['zero', 'boolean', 'Starts at nought. On by default. Turn it off for values that lie close together.'],
            ],
          },
          'It also takes `look`, `appearance` and `plain`. Its glass is quieter than usual, so that colours look the same over any picture.',
        ],
      },
      { title: 'Colours', body: ['There are six, for dark and for light glass, and they are used in their order. They were checked for colour-blind eyes. To use your own, set `color`, or the variables `--glass-c1` to `--glass-c6` in your CSS.'] },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Goes to the chart, then to the button for the table.'], ['← →', 'Go from place to place.'], ['Home, End', 'Go to the first or the last.']] }] },
    ],
  },
  {
    path: '/docs/glass-bars',
    title: 'Glass Bars',
    badge: 'New',
    summary: 'One measure side by side. The lens stands on the bar that is looked at, and its number rolls to the top.',
    about: 'A glass bar chart for React with a lens on the bar you look at, a rolling number, a table view and arrow keys. Live preview, code and props.',
    group: 'Data',
    demo: 'glass-bars',
    item: 'glass-bars',
    sections: [
      { title: 'Use it for', body: [{ list: ['Days, places or products that are compared by one number.'] }, 'For how something changes over a long time, use [Glass Line](/docs/glass-line).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['points', '{ id, label, value }[]', 'One bar each, from nought up. Required.'],
              ['format', '(value: number) => string', 'A value as it is shown.'],
              ['sum', '{ label, value }', 'The number at the top while no bar is looked at. The sum by default.'],
              ['height', 'number', 'Of the tallest bar, in pixels. 168 by default.'],
              ['color', 'string', 'Any CSS colour.'],
            ],
          },
          'The glass itself is as everywhere: it also takes `look`, `appearance` and `plain`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Goes to the bars, and to the button for the table.'], ['← →', 'Go from bar to bar.']] }] },
    ],
  },
  {
    path: '/docs/glass-donut',
    title: 'Glass Donut',
    summary: 'What a whole is made of, with every value beside its name.',
    about: 'A donut chart for React with a legend that shows every value, a glass lens on the part you look at, and safe colours. Live preview, code and props.',
    group: 'Data',
    demo: 'glass-donut',
    item: 'glass-donut',
    sections: [
      { title: 'Use it for', body: [{ list: ['Two to six parts of a whole.'] }, 'Not for parts of about the same size. Numbers in a [table](/docs/glass-table) say more.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Shown at the top, and names it. Required.'],
              ['parts', 'GlassDonutPart[]', 'Each has an `id`, a `label` and a `value`, and may have a `color`. Required.'],
              ['format', '(value: number) => string', 'A value as it is shown.'],
              ['total', 'string', 'Under the sum in the middle. `In all` by default.'],
              ['other', 'string', 'What the smallest ones are called together when there are more than six. `Other` by default.'],
            ],
          },
          'It also takes `look`, `appearance` and `plain`. Its glass is quieter than usual, so that colours look the same over any picture.',
        ],
      },
      { title: 'Colours', body: ['There are six, for dark and for light glass, and they are used in their order. They were checked for colour-blind eyes. To use your own, set `color`, or the variables `--glass-c1` to `--glass-c6` in your CSS.'] },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Goes through the parts.'], ['Enter or Space', 'Keeps one in the middle, or lets it go.']] }] },
    ],
  },
  {
    path: '/docs/glass-gauge',
    title: 'Glass Gauge',
    summary: 'Where a value stands on its scale. The lens is the end of the line.',
    about: 'A gauge for React with zones that say in words what a value means, not only in colour. Live preview, code and props.',
    group: 'Data',
    demo: 'glass-gauge',
    item: 'glass-gauge',
    sections: [
      { title: 'Use it for', body: [{ list: ['Wind, load or speed, where some values are fine and others are not.'] }, 'Not for how much is done. Use a [progress ring](/docs/glass-progress).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Shown under it, and names it. Required.'],
              ['value', 'number', 'Required.'],
              ['min, max', 'number', '0 and 100 by default.'],
              ['format', '(value: number) => string', 'A value as it is shown and read aloud.'],
              ['zones', 'GlassGaugeZone[]', 'What the parts of the scale mean, from the lowest. Each has `to`, a `label`, and may have a `tone`: `good`, `warning` or `critical`.'],
              ['size', 'number', 'Across, in CSS px. 216 by default.'],
            ],
          },
          'It also takes `look`, `appearance` and `plain`. Its glass is quieter than usual, so that colours look the same over any picture.',
        ],
      },
    ],
  },
  {
    path: '/docs/glass-rings',
    title: 'Glass Rings',
    badge: 'New',
    summary: 'Goals as rings that close. One that is passed goes on over its own start.',
    about: 'Activity rings for React: up to four goals that close as you reach them, and go on past 100%. Live preview, code and props.',
    group: 'Data',
    demo: 'glass-rings',
    item: 'glass-rings',
    sections: [
      { title: 'Use it for', body: [{ list: ['Daily goals, up to four at once.'] }, 'For parts of a whole, use [Glass Donut](/docs/glass-donut).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['rings', 'GlassRing[]', 'The outermost first. Each has an `id`, a `label`, a `value` and a `goal`, and may have a `color`. Required.'],
              ['format', '(value: number, goal: number) => string', 'A value and its goal in words.'],
            ],
          },
          'The glass itself is as everywhere: it also takes `look`, `appearance` and `plain`.',
        ],
      },
      { title: 'Keyboard', body: ['There is nothing to press. Every value is written beside the rings.'] },
    ],
  },
  {
    path: '/docs/glass-usage',
    title: 'Glass Usage',
    summary: 'How much of a limit is used, and what for.',
    about: 'A usage meter for React with parts, a warning before the limit and room for an upgrade button. Live preview, code and props.',
    group: 'Data',
    demo: 'glass-usage',
    item: 'glass-usage',
    sections: [
      { title: 'Use it for', body: [{ list: ['Storage, seats, messages and other limits of a plan.'] }, 'Not for work that comes to an end. Use a [progress bar](/docs/glass-progress).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'What the limit is for. Required.'],
              ['limit', 'number', 'How much there is in all. Required.'],
              ['used', 'number', 'How much is used. Leave it out when `parts` are given.'],
              ['parts', 'GlassUsagePart[]', 'What it is used for. Up to six, each with an `id`, a `label` and a `value`.'],
              ['format', '(value: number) => string', 'A value as it is shown.'],
              ['warnAt', 'number', 'The share from which it says that little is left. 0.8 by default.'],
              ['warning, full', 'string', 'What it says then, and when nothing is left. `Almost full` and `Full` by default.'],
              ['detail', 'ReactNode', 'Under it, such as when it starts again.'],
              ['action', 'ReactNode', 'At its end, such as a button to get more.'],
            ],
          },
          'It also takes `look`, `appearance` and `plain`. Inside a pane it has no glass of its own, so several fit under each other.',
        ],
      },
      { title: 'Colours', body: ['There are six, for dark and for light glass, and they are used in their order. They were checked for colour-blind eyes. To use your own, set `color`, or the variables `--glass-c1` to `--glass-c6` in your CSS.'] },
    ],
  },
  {
    path: '/docs/glass-avatars',
    title: 'Glass Avatars',
    badge: 'New',
    summary: 'Who is in on it. The faces overlap, and make room for the one that is looked at.',
    about: 'An avatar group for React with initials or pictures, a status with a shape of its own, and names on hover. Live preview, code and props.',
    group: 'Data',
    demo: 'glass-avatars',
    item: 'glass-avatars',
    sections: [
      { title: 'Use it for', body: [{ list: ['The people on a trip, a document or a board.'] }] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['people', 'GlassPerson[]', 'Each has an `id` and a `name`, and may have a `picture`, a `color` and a `status`: `here`, `away` or `busy`. Required.'],
              ['max', 'number', 'How many are shown before the rest becomes a number. 4 by default.'],
              ['size', 'number', 'In pixels. 40 by default.'],
              ['names', 'boolean', 'Says beside them who they are.'],
            ],
          },
          'It has no glass of its own. Put it in a [pane](/docs/glass-pane).',
        ],
      },
      { title: 'Keyboard', body: ['There is nothing to press. Screen readers hear every name that is shown, and the status.'] },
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
              ['stay', 'number', 'How long it stays, in ms. 5000 by default, or 8000 with an action. 0 keeps it.'],
            ],
          },
          'Those are for `toast(text, options)`. Put one `GlassToaster` inside the scene. It takes `look` and `appearance`.',
        ],
      },
      { title: 'Accessibility', body: ['Toasts are read aloud without moving the focus. The clock stops while the pointer or the focus is on one. Closed by keyboard, it gives the focus back.'] },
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
    path: '/docs/glass-checklist',
    title: 'Glass Checklist',
    badge: 'New',
    summary: 'A few things to do before something else can happen. The ring fills, and a line runs through what is done.',
    about: 'An onboarding checklist for React with a progress ring, a fold that names the next step, and native checkboxes. Live preview, code and props.',
    group: 'Feedback',
    demo: 'glass-checklist',
    item: 'glass-checklist',
    sections: [
      { title: 'Use it for', body: [{ list: ['Setting something up.', 'What to pack or to sign before a trip.'] }, 'For tasks that move between people, use [Glass Kanban](/docs/glass-kanban).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['tasks', 'GlassTask[]', 'Each has an `id`, a `label` and `done`, and may have a `detail`. Required.'],
              ['onChange', '(id: string, done: boolean) => void', 'Required.'],
              ['finished', 'string', 'Said when nothing is left. `All done` by default.'],
              ['folded', 'boolean', 'Starts folded, and names the next task.'],
            ],
          },
          'The glass itself is as everywhere: it also takes `look`, `appearance` and `plain`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Goes through the tasks.'], ['Space', 'Ticks one.'], ['Enter or Space', 'On the heading, folds and unfolds it.']] }] },
    ],
  },
  {
    path: '/docs/glass-skeleton',
    title: 'Glass Skeleton',
    badge: 'New',
    summary: 'The shape of what is on its way. A band of light runs over it, and the real thing comes into focus in its place.',
    about: 'A loading skeleton for React: lines, a face and a picture with a band of light, that give way to the real content. Live preview, code and props.',
    group: 'Feedback',
    demo: 'glass-skeleton',
    item: 'glass-skeleton',
    sections: [
      { title: 'Use it for', body: [{ list: ['Text and pictures that take more than a moment.'] }, 'Not for work that someone started. Use [Glass Action](/docs/glass-action) or [Glass Progress](/docs/glass-progress).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['busy', 'boolean', 'Shows the shapes instead of what is inside. Required.'],
              ['children', 'ReactNode', 'The real thing.'],
              ['lines', 'number', 'Lines of text. 3 by default.'],
              ['round', 'boolean', 'A round shape before the lines, for a face.'],
              ['picture', 'number', 'A field above the lines, this many pixels high.'],
            ],
          },
          'It has no glass of its own. Put it in a [pane](/docs/glass-pane).',
        ],
      },
      { title: 'Keyboard', body: ['There is nothing to press. Screen readers hear that it is loading.'] },
    ],
  },
  {
    path: '/docs/glass-countdown',
    title: 'Glass Countdown',
    summary: 'The time that is left until something. Only the numbers that change move.',
    about: 'A countdown timer for React in days, hours, minutes and seconds that stays exact in background tabs. Live preview, code and props.',
    group: 'Feedback',
    demo: 'glass-countdown',
    item: 'glass-countdown',
    sections: [
      { title: 'Use it for', body: [{ list: ['A sale, a launch, or a boat that will not wait.'] }, 'Not to hurry people who are filling something in.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'What it counts down to, in words. Required.'],
              ['to', 'Date | number', 'The moment itself: a date, or milliseconds as from `Date.now()`. Required.'],
              ['onEnd', '() => void', 'Runs when it gets to nothing while it is shown.'],
              ['done', 'ReactNode', 'Shown afterwards. `It is time` by default.'],
              ['names', '[string, string, string, string]', 'Under the numbers. `Days`, `Hours`, `Minutes` and `Seconds` by default.'],
            ],
          },
          'It also takes `look`, `appearance` and `plain`.',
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
    ],
  },
  {
    path: '/docs/glass-reactions',
    title: 'Glass Reactions',
    badge: 'New',
    summary: 'An answer in one press. The sign jumps, throws a few drops, and its number rolls on.',
    about: 'Emoji reactions for React with a glass lens, a small burst and counts that roll. Live preview, code and props.',
    group: 'Feedback',
    demo: 'glass-reactions',
    item: 'glass-reactions',
    sections: [
      { title: 'Use it for', body: [{ list: ['Photos, messages and posts.'] }] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['options', 'GlassReaction[]', 'Each has an `id`, a `label`, a `sign` such as an emoji, and the `count` from everybody else. Required.'],
              ['value', 'string[]', 'The ids of the visitor’s own. They are added to the counts. Required.'],
              ['onChange', '(value: string[]) => void', 'Required.'],
            ],
          },
          'The glass itself is as everywhere: it also takes `look`, `appearance` and `plain`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Goes through them.'], ['Enter or Space', 'Gives one, or takes it back.']] }] },
    ],
  },
  {
    path: '/docs/glass-loupe',
    title: 'Glass Loupe',
    badge: 'Updated',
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
      { title: 'Keyboard', body: [{ keys: [['Arrow keys', 'Move it by 12 pixels, or by 48 with Shift.'], ['+ and −', 'Show things larger or smaller, from 1.5 to 6 times.']] }, 'By hand: pinch on the picture or on a trackpad, or press it twice.'] },
    ],
  },
  {
    path: '/docs/glass-compare',
    title: 'Glass Compare',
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
    ],
  },
  {
    path: '/docs/glass-carousel',
    title: 'Glass Carousel',
    summary: 'Slides side by side. It scrolls like any page, and the lens glides over the dots.',
    about: 'A carousel for React on native scroll snap, so touch, wheel and trackpad work, with buttons, dots and arrow keys. Live preview, code and props.',
    group: 'Showpieces',
    demo: 'glass-carousel',
    item: 'glass-carousel',
    sections: [
      { title: 'Use it for', body: [{ list: ['A handful of things of equal weight, such as rooms or places.'] }, 'Not for what people must see. Most look at the first slide only.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['children', 'ReactNode', 'One child to a slide. Each gets a pane. Required.'],
              ['names', 'string[]', 'Name the slides for screen readers.'],
              ['onChange', '(index: number) => void', 'Runs when another slide is in front.'],
            ],
          },
          'It also takes `look`, `appearance` and `plain`. Set `--glass-slide` for the width of a slide, such as `100%`.',
        ],
      },
      { title: 'It does not move by itself', body: ['That is on purpose. Slides that change on their own are hard to read, and harder to press.'] },
      { title: 'Keyboard', body: [{ keys: [['← →', 'With the slides in focus: go to the one before or after.'], ['Home, End', 'Go to the first or the last.'], ['Tab', 'Goes to the slides, the buttons and the dots.']] }] },
    ],
  },
  {
    path: '/docs/glass-wallet',
    title: 'Glass Wallet',
    summary: 'Cards that lie over each other with their titles in sight. A press takes one out.',
    about: 'A wallet style card stack for React: tinted glass cards that open one at a time while the others gather below. Live preview, code and props.',
    group: 'Showpieces',
    demo: 'glass-wallet',
    item: 'glass-wallet',
    sections: [
      { title: 'Use it for', body: [{ list: ['Tickets, passes and bank cards on a phone.'] }, 'Not for more than about eight cards. Use a [list](/docs/glass-sortable) or [accordion](/docs/glass-accordion).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['cards', 'GlassWalletCard[]', 'Each has an `id` and a `title`, and may have a `mark` at the end of its top line and a `color` for its glass, such as `#1f6f8b`. Required.'],
              ['children', '(card) => ReactNode', 'What a card shows under its title. Required.'],
              ['height', 'number', 'Height of a card, in CSS px. 200 by default.'],
              ['onOpen', '(card | null) => void', 'Runs when a card is taken out, and with null when it goes back.'],
            ],
          },
          'It also takes `look`, `appearance` and `plain`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Tab', 'Goes through the cards.'], ['Enter or Space', 'Takes one out, or puts it back.'], ['Escape', 'Puts it back.']] }] },
    ],
  },
  {
    path: '/docs/glass-deck',
    title: 'Glass Deck',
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
    ],
  },
  {
    path: '/docs/glass-chat',
    title: 'Glass Chat',
    summary: 'A conversation with an AI. The answer grows word by word, and the lens is where you write.',
    about: 'An AI chat for React in glass: answers that stream in, a stop button, code blocks, suggestions and copy. Bring your own AI. Live preview, code and props.',
    group: 'Showpieces',
    demo: 'glass-chat',
    item: 'glass-chat',
    sections: [
      { title: 'Use it for', body: [{ list: ['Assistants and help inside an app.', 'Messages between people.'] }, 'There is no AI in it. The preview plays answers that were written beforehand.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'What the conversation is, for screen readers.'],
              ['messages', 'ChatMessage[]', 'Each has an `id`, `from` (`me` or `them`) and its `text`. To stream an answer, pass the last message again with more text.'],
              ['onSend', '(text: string) => void', 'Someone has sent a message. Add it to `messages`.'],
              ['busy', 'boolean', 'An answer is on its way. The send button becomes Stop.'],
              ['onStop', '() => void', 'Stop was pressed.'],
              ['onRetry', '() => void', 'Adds a button under the last answer to try again.'],
              ['suggestions', 'string[]', 'Questions to begin with.'],
              ['welcome', 'ReactNode', 'Stands above the suggestions.'],
              ['render', '(text: string) => ReactNode', 'Shows the text of an answer, for example as Markdown. Without it, code and code blocks are shown.'],
            ],
          },
          PANE_PROPS,
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Enter', 'Sends the message'], ['Shift Enter', 'Starts a new line']] }] },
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
    ],
  },
  {
    path: '/docs/glass-tilt',
    title: 'Glass Tilt',
    badge: 'New',
    summary: 'A card that leans towards the pointer while colours run over its foil, and turns over.',
    about: 'A holographic 3D card for React that tilts towards the pointer, shines like foil and flips to its back. Live preview, code and props.',
    group: 'Showpieces',
    demo: 'glass-tilt',
    item: 'glass-tilt',
    sections: [
      { title: 'Use it for', body: [{ list: ['A member card, a pass or a prize.', 'One thing on a page that should be remembered.'] }, 'Not for a list of cards. Ten that move are nine too many.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['children', 'ReactNode', 'The front. Required.'],
              ['back', 'ReactNode', 'The other side. With it the card gets a button to turn it over.'],
              ['lean', 'number', 'The most it leans, in degrees. 11 by default.'],
              ['foil', 'boolean', 'The colours that run over it. On by default.'],
              ['radius', 'number', 'Corner radius in pixels. 26 by default.'],
            ],
          },
          'The glass itself is as everywhere: it also takes `look`, `appearance` and `plain`. With reduced motion it does not lean, and turns over at once.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Enter or Space', 'On its button, turns the card over.']] }] },
    ],
  },
  {
    path: '/docs/glass-ticket',
    title: 'Glass Ticket',
    badge: 'New',
    summary: 'A ticket whose stub tears off along its holes, one after the other. Let go too early, and it settles back.',
    about: 'A boarding pass for React whose stub tears off along the perforation, hole by hole. With a button for the keyboard. Live preview, code and props.',
    group: 'Showpieces',
    demo: 'glass-ticket',
    item: 'glass-ticket',
    sections: [
      { title: 'Use it for', body: [{ list: ['Checking in, or using a voucher once.'] }, 'Make sure that it is used on your server as well. A torn picture is still a picture.'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['children', 'ReactNode', 'What is on the ticket. Required.'],
              ['stub', 'ReactNode', 'What is on the part that comes off. Required.'],
              ['torn', 'boolean', 'Whether it has come off. Required.'],
              ['onTear', '() => void', 'Called when the last hole gives way. Required.'],
              ['action', 'string', 'On the button for the keyboard. `Tear off` by default.'],
            ],
          },
          'The glass itself is as everywhere: it also takes `look`, `appearance` and `plain`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['Enter or Space', 'On the button of the stub, tears it off.']] }] },
    ],
  },
  {
    path: '/docs/glass-coverflow',
    title: 'Glass Coverflow',
    badge: 'New',
    summary: 'Pictures standing one behind the other. Throw them along, and the one in front turns to you and says its name.',
    about: 'A cover flow for React: 3D pictures you can throw, with momentum, snapping and a glass plate for the title. Live preview, code and props.',
    group: 'Showpieces',
    demo: 'glass-coverflow',
    item: 'glass-coverflow',
    sections: [
      { title: 'Use it for', body: [{ list: ['Albums, places and films, where the picture says it all.'] }, 'For slides with text, use [Glass Carousel](/docs/glass-carousel).'] },
      {
        title: 'Props',
        body: [
          {
            props: [
              ['label', 'string', 'Names it for screen readers. Required.'],
              ['covers', 'GlassCover[]', 'Each has an `id`, a `title` and a `picture`, and may have a `detail`. Required.'],
              ['value', 'number', 'Which one stands in front, from 0. Required.'],
              ['onChange', '(index: number) => void', 'Required.'],
              ['onOpen', '(index: number) => void', 'Runs when the one in front is pressed.'],
            ],
          },
          'The glass itself is as everywhere: it also takes `look`, `appearance` and `plain`.',
        ],
      },
      { title: 'Keyboard', body: [{ keys: [['← →', 'Go to the next one.'], ['Home, End', 'Go to the first and the last.'], ['Enter or Space', 'Opens the one in front.']] }] },
    ],
  },
  {
    path: '/changelog',
    title: 'Changelog',
    summary: 'What is new, what got better and what was fixed.',
    about: 'Every version of Neoteric UI: new glass components for React, improvements and fixes, with dates.',
    group: 'More',
    quiet: true,
    sections: [
      {
        title: 'Version 1.0.0',
        body: [
          '31 December 2026. 100 components that stay as they are, and a server that tells your clanker about them.',
          {
            changes: [
              ['New', 'An [MCP server](/docs/mcp) at `neoteric-ui.haikalakif.com/mcp`. Claude Code, Codex, Cursor and VS Code can look up components, props and examples by themselves.'],
              ['New', '[Glass Slider](/docs/glass-slider) has `marks`: dots and values under the line, for sliders with a few steps.'],
              ['New', 'Changing from dark to light is a sunrise: daylight climbs the page with the colours of a low sun. Changing back, night comes down.'],
              ['Improved', 'From now on, names and props only change with a new major version.'],
              ['Improved', 'Pages with a lot of glass scroll far more smoothly: scenes away from the screen rest, and all the glass of a frame is drawn in one go.'],
              ['Improved', 'The glass of Neoteric UI is called [HyperGlass](/docs/material), everywhere on this site.'],
              ['Improved', 'The docs for coding assistants are now [For Clankers](/docs/ai).'],
              ['Improved', 'The first pages of the docs show live glass above its code: [a first pane](/docs#first-pane), [a picture and a moving backdrop](/docs/scenes), and [the four knobs](/docs/material) to try.'],
            ],
          },
        ],
      },
      {
        title: 'Version 0.10.0',
        body: [
          '30 December 2026. 28 new components, which makes 100, and a whole website built with them.',
          {
            changes: [
              ['New', 'The [showcase](/showcase): a museum of daylight, with 26 real paintings from The Cleveland Museum of Art, tickets, a planned visit and a staff desk. It uses all 100 components. Press *Look inside* and point at anything to see which component it is.'],
              ['New', 'Charts and numbers: [Bars](/docs/glass-bars), [Rings](/docs/glass-rings), [Heatmap](/docs/glass-heatmap), [Histogram](/docs/glass-histogram) and [Metric](/docs/glass-metric).'],
              ['New', 'To choose and to fill in: [Picks](/docs/glass-picks), [Options](/docs/glass-options), [Dates](/docs/glass-dates), [Quantity](/docs/glass-quantity), [Ruler](/docs/glass-ruler), [Rating](/docs/glass-rating), [Edit](/docs/glass-edit) and [Signature](/docs/glass-signature).'],
              ['New', 'To act and to find the way: [Header](/docs/glass-header), [Toolbar](/docs/glass-toolbar), [Bloom](/docs/glass-bloom), [Context](/docs/glass-context), [Confirm](/docs/glass-confirm), [Swipe](/docs/glass-swipe), [Reactions](/docs/glass-reactions) and [Hover](/docs/glass-hover).'],
              ['New', 'To show: [Coverflow](/docs/glass-coverflow), [Tilt](/docs/glass-tilt), [Ticket](/docs/glass-ticket), [Avatars](/docs/glass-avatars), [Steps](/docs/glass-steps), [Checklist](/docs/glass-checklist) and [Skeleton](/docs/glass-skeleton).'],
              ['New', 'The border of [Glass Split](/docs/glass-split) has weight: flick it and it goes on, pull it past its limits and it gives way and springs back. `onChange` tells you the new share.'],
              ['New', '[Glass Button](/docs/glass-button) has a `tone`: `strong` for the main action, `danger` for what cannot be undone. [Glass Form](/docs/glass-form) uses it.'],
              ['New', '[Breadcrumbs](/docs/glass-breadcrumbs) fold a long way in the middle with `max`, may have icons, and a lens follows the pointer.'],
              ['New', '[Coverflow](/docs/glass-coverflow) takes a `size`, for larger covers.'],
              ['New', 'Pinch the [loupe](/docs/glass-loupe), or press it twice, to see things larger.'],
              ['New', 'A [privacy policy](/privacy) and [terms](/terms).'],
              ['Improved', 'The [gallery](/gallery) opens with a wall of working components over one landscape, from edge to edge.'],
              ['Improved', 'Gallery, showcase and lab are together under *Explore* in the header, also on a phone.'],
              ['Improved', 'A [switch](/docs/glass-switch) that is on is filled, so on and off differ at a glance.'],
              ['Improved', 'The cards of a [wallet](/docs/glass-wallet) keep their colours in the light theme, with words that suit each colour.'],
              ['Improved', 'A [combobox](/docs/glass-combobox) shows that it opens, ticks the chosen option, and can say what is wrong with `error`.'],
              ['Improved', 'The [dock](/docs/glass-dock) moves by arrow keys, and a [menu](/docs/glass-menu) finds an action by its first letter.'],
              ['Improved', 'Events in a [timeline](/docs/glass-timeline) that lie side by side show times that fit, and no lines run through them.'],
              ['Improved', 'Everything you need to begin is on one page: [Get started](/docs).'],
              ['Improved', 'The rail beside a page marks the section that you are reading, and lights up exactly what is on the screen.'],
              ['Improved', 'Larger places to touch in the [color picker](/docs/glass-color) and the [table](/docs/glass-table). A [stepper](/docs/glass-stepper) no longer changes when a finger only scrolls past.'],
              ['Fixed', 'The words of a [button](/docs/glass-button) or an [action](/docs/glass-action) jumped when it became wider or narrower. Now the glass and the words change as one.'],
              ['Fixed', 'In the list of components, the mark under the pointer flew in from the top.'],
              ['Fixed', 'A closed [window](/docs/glass-window) in a scene left an empty pane, and a small [user menu](/docs/glass-user-menu) inside another pane lost its shape.'],
              ['Fixed', 'Leaving a page while a [chat](/docs/glass-chat), a [carousel](/docs/glass-carousel) or something in motion was on it could report an error.'],
              ['Fixed', '[Pagination](/docs/glass-pagination) left pages out on a phone, also when there were only three.'],
              ['Fixed', 'Marking text in a [dialog](/docs/glass-dialog), [drawer](/docs/glass-drawer) or [command palette](/docs/glass-command) past its edge closed it.'],
              ['Fixed', 'The keyboard lost its place at the ends of [pagination](/docs/glass-pagination), [calendar](/docs/glass-calendar) and [deck](/docs/glass-deck), and after closing a [notification](/docs/glass-notifications) or [toast](/docs/glass-toast).'],
              ['Fixed', 'On a wide touch screen, a second tap on a menu of the [header](/docs/glass-header) closes it, and on a phone its menu is as tall as what is in it.'],
              ['Fixed', 'The [ruler](/docs/glass-ruler) went past `max` when the steps do not end there, and lost the decimals of `min`.'],
              ['Fixed', 'The [dock](/docs/glass-dock) calls your own `onKeyDown` and `onPointerLeave` as well.'],
              ['Fixed', 'Quick presses in a [coverflow](/docs/glass-coverflow) were lost, and the words of an empty [deck](/docs/glass-deck) could not be seen.'],
              ['Fixed', 'Long lists of a [select](/docs/glass-select) or of [picks](/docs/glass-picks) scroll, and [tags](/docs/glass-tags) that are too long are cut.'],
              ['Fixed', 'A press on the line of a [range](/docs/glass-range) moves the nearer end, and now it stays in the hand.'],
              ['Fixed', 'A [notification](/docs/glass-notifications) or a [ticket](/docs/glass-ticket) that flies away no longer makes the page wider.'],
              ['Fixed', 'A press anywhere in a [text field](/docs/glass-input) puts the cursor into it.'],
              ['Fixed', 'The parts of a [donut](/docs/glass-donut) always add up to 100%.'],
            ],
          },
        ],
      },
      {
        title: 'Version 0.9.2',
        body: ['29 December 2026. A name with a shape of its own.', { changes: [['Improved', 'The name on the [landing page](/) is set in MuseoModerno, with a curved N.']] }],
      },
      {
        title: 'Version 0.9.1',
        body: [
          '29 December 2026. A site that is easier to read, and more fun to use.',
          {
            changes: [
              ['Improved', 'The [gallery](/gallery) is new. Every component has a card of its own, with its name and what it is for on plain paper. The kinds stay in reach at the top.'],
              ['Improved', 'The list of pages has groups that open and close, and marks that glide to where you point.'],
              ['New', 'A card of the gallery grows into its page, and a new backdrop sweeps over all the cards.'],
              ['Fixed', '[Chat](/docs/glass-chat) no longer pulls you back down when you scroll up just as a new word arrives.'],
              ['Fixed', '“On this page” starts with the preview, and shows every section that is on the screen.'],
              ['Fixed', 'The lines behind the page stay quiet where there are words.'],
            ],
          },
        ],
      },
      {
        title: 'Version 0.9.0',
        body: [
          '29 December 2026. A place to talk to an AI.',
          {
            changes: [
              ['New', '[Chat](/docs/glass-chat), a conversation whose answers grow word by word, with a stop button, code blocks, suggestions and copy. Bring your own AI.'],
            ],
          },
        ],
      },
      {
        title: 'Version 0.8.0',
        body: [
          '29 December 2026. Glass that you can tune, and tests that watch over all of it.',
          {
            changes: [
              ['New', 'Tune the glass under every preview: frost, tint, bend, colour and corners. All previews wear what you make, and the code is ready to copy.'],
              ['New', '`corners` on a [scene](/docs/scenes) makes everything inside square, softer or rounder.'],
              ['New', `A [guide for contributors](${REPO}/blob/main/CONTRIBUTING.md), and tests that open every component on each change.`],
              ['Fixed', 'Screen readers now say the name of a [Slider](/docs/glass-slider). They only heard its number before.'],
              ['Fixed', '[Carousel](/docs/glass-carousel) and [Window](/docs/glass-window) are described correctly to screen readers.'],
              ['Fixed', 'The site no longer has missing files for a minute or two after a release.'],
            ],
          },
        ],
      },
      {
        title: 'Version 0.7.2',
        body: [
          '29 December 2026. Previews that are there when you are.',
          {
            changes: [
              ['Improved', 'Choosing a component changes the preview almost at once. The frame stays, and only the component in it changes.'],
              ['Fixed', 'A preview no longer waits a third of a second after everything has loaded.'],
            ],
          },
        ],
      },
      {
        title: 'Version 0.7.1',
        body: [
          '28 December 2026. A pile that opens, seven backdrops, and a site made with its own parts.',
          {
            changes: [
              ['New', '[Stack](/docs/glass-stack), cards in a pile that opens into a list.'],
              ['New', 'Seven backdrops for the previews and the [gallery](/gallery), drawn in code: silk, contours, a drafting board, tiles, lights, dunes and rings. Each component starts on one of them, and you can change it.'],
              ['Improved', 'A preview has a switch with Desktop and Phone, so the way back is always in sight. The page of its own opens in a new tab.'],
              ['Improved', 'The list of sections is a thread with a glass bead on it. The bead follows you as you read.'],
              ['Improved', 'The controls of the docs are made with [Segmented](/docs/glass-segmented), [Action](/docs/glass-action) and [Pane](/docs/glass-pane).'],
              ['Improved', 'The site has a new icon, and its pages say in their titles what people look for.'],
            ],
          },
        ],
      },
      {
        title: 'Version 0.7.0',
        body: [
          '28 December 2026. Eighteen components, and sliders that give way.',
          {
            changes: [
              ['New', 'Charts: [Line](/docs/glass-line), [Donut](/docs/glass-donut), [Gauge](/docs/glass-gauge) and [Usage](/docs/glass-usage), with colours that were checked for colour-blind eyes.'],
              ['New', 'Data: [Tree Table](/docs/glass-tree-table) and [Activity](/docs/glass-activity), for what happened and what is still to come.'],
              ['New', 'Forms: [Form](/docs/glass-form), [Action](/docs/glass-action), [Money](/docs/glass-money), [Password](/docs/glass-password), [Tags](/docs/glass-tags) and [Chips](/docs/glass-chips).'],
              ['New', '[Expand](/docs/glass-expand), a card that grows into a window, and [Search](/docs/glass-search), a button that grows into a field.'],
              ['New', '[Carousel](/docs/glass-carousel), [Wallet](/docs/glass-wallet), [Countdown](/docs/glass-countdown) and [User Menu](/docs/glass-user-menu).'],
              ['Improved', '[Slider](/docs/glass-slider) and [Range](/docs/glass-range) are elastic: pulled past an end, the line stretches and springs back.'],
              ['Improved', '[Input](/docs/glass-input) takes `start`, `end` and `below`. [Menu](/docs/glass-menu) takes `top`, and its rows take `icon` and `line`. [Select](/docs/glass-select) and [Checkbox](/docs/glass-checkbox) can say what is wrong.'],
            ],
          },
        ],
      },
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
              ['New', 'Docs [For Clankers](/docs/ai), with a skill and a prompt.'],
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
  {
    path: '/privacy',
    title: 'Privacy policy',
    summary: 'This site has no accounts, no ads and no trackers. Here is the little that does happen.',
    about: 'What the Neoteric UI website does with your data: no accounts, no ads, no trackers. What stays in your browser, and what the host sees.',
    group: 'More',
    quiet: true,
    sections: [
      {
        title: 'In short',
        body: [
          'Last changed on 31 December 2026.',
          {
            list: [
              'You do not need an account, and we never ask for your name or address.',
              'There are no ads, no analytics scripts and no cookies of our own.',
              'What you type, drop or draw in a preview stays in your browser.',
              'The components send nothing anywhere, in this site or in yours.',
            ],
          },
          '“We” is HaikalAkif, who makes Neoteric UI. This policy is about the website neoteric-ui.haikalakif.com.',
        ],
      },
      {
        title: 'What stays in your browser',
        body: [
          'The site remembers three choices in the local storage of your browser. They are not sent to us:',
          {
            list: ['`theme`: whether you chose the light or the dark theme.', '`glass`: the glass that you tuned, if you did.', '`runner`: the package manager that install commands are shown for.'],
          },
          'Clear the data of this site in your browser and they are gone. A picture that you open in the [glass lab](/lab) is only read by the page itself. It is not uploaded, and closing the page forgets it.',
        ],
      },
      {
        title: 'What the host sees',
        body: [
          'The site is delivered by [Cloudflare](https://www.cloudflare.com/privacypolicy/). As with every website, your browser has to tell it your IP address, the page you ask for and what kind of browser you use. Cloudflare uses this to deliver the site and to protect it from attacks. For that protection it may set a cookie of its own, and your browser may tell it when a page could not be reached.',
          'We see totals from Cloudflare and from Google Search, such as the number of visits, countries and search words. They do not tell us who you are.',
        ],
      },
      {
        title: 'The MCP server',
        body: ['When you connect an assistant to the [MCP server](/docs/mcp), it sends us the words it looks for, such as “date picker”, and nothing about your project or about you. They are used for the answer and then gone: we keep no log of them. Cloudflare sees the request, as for any page.'],
      },
      {
        title: 'Other sites',
        body: ['The code lives on GitHub. When you visit it, install a component or write there, the [privacy statement of GitHub](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement) counts. What you write in an issue is public.'],
      },
      {
        title: 'Your rights',
        body: ['Many laws let you ask what is kept about you, and have it put right or deleted. We keep nothing that we could connect to you, apart from what you write to us on GitHub, which you can change or delete there yourself.'],
      },
      {
        title: 'Changes and questions',
        body: [`If the site starts to do something else, this page changes first, with a new date at the top. For a question, [open an issue on GitHub](${REPO}/issues). Issues are public, so leave out anything private.`],
      },
    ],
  },
  {
    path: '/terms',
    title: 'Terms of service',
    summary: 'The rules for this website and for the components, in plain words.',
    about: 'The terms for the Neoteric UI website and its open source components: the MIT licence, fair use of the site, and no warranty.',
    group: 'More',
    quiet: true,
    sections: [
      {
        title: 'What this covers',
        body: ['Last changed on 29 December 2026.', 'These terms are between you and HaikalAkif, who makes Neoteric UI. They are for the website neoteric-ui.haikalakif.com. By using the site you agree to them. If you do not, please do not use it.'],
      },
      {
        title: 'The components',
        body: [
          `The code is free and open source under the [MIT licence](${REPO}/blob/main/LICENSE). You may use it, change it and sell what you make with it, also at work. Keep the licence and the notices that come with the code. Where these terms and the licence differ about the code, the licence counts.`,
          'Some parts come from other open source projects under their own licences. Their notices are in `engine/THIRD-PARTY-NOTICES.md`.',
          'The licence is for the code and not for the name. Please do not present your own version as the official Neoteric UI.',
        ],
      },
      {
        title: 'The website',
        body: ['The site is free to use and needs no account. Do not try to break it, overload it or get around its protection, and do not use it for anything against the law. The names, trips and prices in the previews are made up.'],
      },
      {
        title: 'No warranty',
        body: [
          'The site and the components are given as they are. We work with care, but we do not promise that they are free of mistakes, that they fit your purpose or that the site is always there. Test what you use before you rely on it.',
          'As far as the law allows, we are not liable for damage that comes from using the site or the components. Nothing here takes away rights that the law gives you and that cannot be waived.',
        ],
      },
      {
        title: 'Other sites',
        body: ['Links lead to sites that we do not run, such as GitHub. Their own terms count there.'],
      },
      {
        title: 'Changes and questions',
        body: [`Names, props and pages can change, and so can these terms. The date at the top says when they last did. For a question, [open an issue on GitHub](${REPO}/issues). What happens with your data is in the [privacy policy](/privacy).`],
      },
    ],
  },
]

/** What it all is, in two sentences: for the landing page and for search engines. */
export const ABOUT = `${pages.filter((page) => page.item).length} HyperGlass components for React, free and open source. Real refraction in WebGL2, text that stays readable, and full keyboard support.`
