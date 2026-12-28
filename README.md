# Neoteric UI

Glass components for React that bend what is behind them. Real refraction in WebGL2, text that stays readable, and no dependencies beyond React.

**[Website](https://neoteric-ui.haikalakif.com)** · **[Gallery](https://neoteric-ui.haikalakif.com/gallery)** · **[Docs](https://neoteric-ui.haikalakif.com/docs)** · **[For AI agents](https://neoteric-ui.haikalakif.com/docs/ai)** · **[Changelog](https://neoteric-ui.haikalakif.com/changelog)**

[![A glass disc bending folds of silk behind the word Neoteric](public/og.jpg)](https://neoteric-ui.haikalakif.com)

> Version 0.3. The components work, but names and props can still change.

## Install

In a project that uses shadcn, add a component by name. The files land in your project and are yours to change:

```sh
npx shadcn@latest add HaikalAkif/neoteric-ui/glass-dock
```

`pnpm dlx`, `yarn dlx` and `bunx --bun` work in place of `npx`.

In any other React project, copy the whole set. It does not need Tailwind:

```sh
npx degit HaikalAkif/neoteric-ui/src/components/neoteric src/components/neoteric
```

## Use

A scene paints the backdrop, and every pane inside bends it:

```tsx
'use client'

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
}
```

A web page cannot read the pixels behind an element, so the glass bends the backdrop that its scene owns, not other page content.

## The set

| Component | What it is for |
|---|---|
| [Glass Pane](https://neoteric-ui.haikalakif.com/docs/glass-pane) | The surface that the others are made of |
| [Glass Dock](https://neoteric-ui.haikalakif.com/docs/glass-dock) | Moving between the places in an app |
| [Glass Command](https://neoteric-ui.haikalakif.com/docs/glass-command) | Finding and running any action from the keyboard |
| [Glass Window](https://neoteric-ui.haikalakif.com/docs/glass-window) | A window to drag around |
| [Glass Button](https://neoteric-ui.haikalakif.com/docs/glass-button) | A main action on top of a picture |
| [Glass Tabs](https://neoteric-ui.haikalakif.com/docs/glass-tabs) | A few views of the same thing |
| [Glass Menu](https://neoteric-ui.haikalakif.com/docs/glass-menu) | A short list of actions behind a button |
| [Glass Dialog](https://neoteric-ui.haikalakif.com/docs/glass-dialog) | A question that must be answered first |
| [Glass Toast](https://neoteric-ui.haikalakif.com/docs/glass-toast) | Saying that something worked, with an undo |
| [Glass Slider](https://neoteric-ui.haikalakif.com/docs/glass-slider) | A value set by feel |
| [Glass Switch](https://neoteric-ui.haikalakif.com/docs/glass-switch) | A setting that is on or off |
| [Glass Input](https://neoteric-ui.haikalakif.com/docs/glass-input) | Short text, with a hint and an error |
| [Glass Select](https://neoteric-ui.haikalakif.com/docs/glass-select) | One choice from a longer list |
| [Glass Popover](https://neoteric-ui.haikalakif.com/docs/glass-popover) | A few settings beside their button |
| [Glass Tooltip](https://neoteric-ui.haikalakif.com/docs/glass-tooltip) | A few words about a control |
| [Glass Sidebar](https://neoteric-ui.haikalakif.com/docs/glass-sidebar) | The places of a larger app, in groups |

They all share one [material](https://neoteric-ui.haikalakif.com/docs/material) with four knobs, support the keyboard and reduced motion, and fall back to CSS glass without WebGL2.

## AI assistants

Add the skill to the coding agents you use:

```sh
npx skills add HaikalAkif/neoteric-ui
```

Or point an assistant at [llms.txt](https://neoteric-ui.haikalakif.com/llms.txt), or at [llms-full.txt](https://neoteric-ui.haikalakif.com/llms-full.txt) for all the docs in one file. Every docs page also has a Markdown copy at its own address plus `.md`.

## Develop

```sh
pnpm install
pnpm dev      # the site, with /lab for trying your own picture
pnpm build    # checks the types and writes the site to dist/client
```

| Folder | Holds |
|---|---|
| [src/components/neoteric](src/components/neoteric) | The components, and the engine that draws the glass |
| [src/docs](src/docs) | Everything the docs say, and the demos they show |
| [skills](skills) | The skill for coding agents |

Issues and pull requests are welcome. Run `pnpm build` before you open one. [PLAN.md](PLAN.md) has the roadmap and the reasons behind the main decisions.

## Licence and credits

[MIT](LICENSE) © HaikalAkif

The material is ported from HyperGlass in [rustyfiles](https://github.com/gelenmedya/rustyfiles), which builds on [amazing-glass](https://github.com/tomacco/amazing-glass). Their notices are in [THIRD-PARTY-NOTICES.md](src/components/neoteric/engine/THIRD-PARTY-NOTICES.md).
