# Neoteric UI

Glass components for React that bend what is behind them. Real refraction in WebGL2, text that stays readable, and no dependencies beyond React.

**[Website](https://neoteric-ui.haikalakif.com)** · **[Gallery](https://neoteric-ui.haikalakif.com/gallery)** · **[Docs](https://neoteric-ui.haikalakif.com/docs)** · **[For AI agents](https://neoteric-ui.haikalakif.com/docs/ai)** · **[Changelog](https://neoteric-ui.haikalakif.com/changelog)**

[![A glass disc bending folds of silk behind the word Neoteric](public/og.jpg)](https://neoteric-ui.haikalakif.com)

> Version 0.5. The components work, but names and props can still change.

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

38 components, all live in the [gallery](https://neoteric-ui.haikalakif.com/gallery).

### Surfaces

| Component | What it is |
|---|---|
| [Glass Pane](https://neoteric-ui.haikalakif.com/docs/glass-pane) | The base surface. Everything else is built on it. |
| [Glass Window](https://neoteric-ui.haikalakif.com/docs/glass-window) | A pane with a title that can be moved, and that fits what it holds. |
| [Glass Dialog](https://neoteric-ui.haikalakif.com/docs/glass-dialog) | Asks one thing over the whole page, which dims and waits. |
| [Glass Drawer](https://neoteric-ui.haikalakif.com/docs/glass-drawer) | A tall pane that comes in from a side of the page, which dims and waits. |
| [Glass Popover](https://neoteric-ui.haikalakif.com/docs/glass-popover) | A button that opens a small pane beside it. The page stays usable. |
| [Glass Tooltip](https://neoteric-ui.haikalakif.com/docs/glass-tooltip) | A few words about a control, for the pointer and for the keyboard. |
| [Glass Accordion](https://neoteric-ui.haikalakif.com/docs/glass-accordion) | Questions and their answers. One is open at a time. |

### Navigation

| Component | What it is |
|---|---|
| [Glass Dock](https://neoteric-ui.haikalakif.com/docs/glass-dock) | A row of an app’s main places. A lens rests on the open one. |
| [Glass Sidebar](https://neoteric-ui.haikalakif.com/docs/glass-sidebar) | The places of an app in a column that folds to icons. |
| [Glass Tabs](https://neoteric-ui.haikalakif.com/docs/glass-tabs) | Views of one thing in a single pane. The lens glides to the open one. |
| [Glass Menu](https://neoteric-ui.haikalakif.com/docs/glass-menu) | A button that opens a short list of actions. |
| [Glass Command](https://neoteric-ui.haikalakif.com/docs/glass-command) | A command palette. Type to find an action, Enter to run it. |
| [Glass Breadcrumbs](https://neoteric-ui.haikalakif.com/docs/glass-breadcrumbs) | The way back up from a page. |
| [Glass Pagination](https://neoteric-ui.haikalakif.com/docs/glass-pagination) | Pages of a long list. The lens glides to the open one. |

### Forms

| Component | What it is |
|---|---|
| [Glass Button](https://neoteric-ui.haikalakif.com/docs/glass-button) | A button that lights up under the pointer. |
| [Glass Hold](https://neoteric-ui.haikalakif.com/docs/glass-hold) | A button to hold down. The colour fills it on the way, and drains when it is let go. |
| [Glass Input](https://neoteric-ui.haikalakif.com/docs/glass-input) | A line of text to fill in, with room for help and for what is wrong. |
| [Glass Textarea](https://neoteric-ui.haikalakif.com/docs/glass-textarea) | Several lines of text. It grows with what is written. |
| [Glass Select](https://neoteric-ui.haikalakif.com/docs/glass-select) | One choice from a list. The lens marks the option that Enter would take. |
| [Glass Combobox](https://neoteric-ui.haikalakif.com/docs/glass-combobox) | One choice from a long list, found by typing part of it. |
| [Glass Checkbox](https://neoteric-ui.haikalakif.com/docs/glass-checkbox) | One thing to agree to or to pick, for use inside a pane. |
| [Glass Radio](https://neoteric-ui.haikalakif.com/docs/glass-radio) | One choice out of a few, all of them in sight. For use inside a pane. |
| [Glass Segmented](https://neoteric-ui.haikalakif.com/docs/glass-segmented) | Two to five short choices side by side. The lens glides to the chosen one. |
| [Glass Switch](https://neoteric-ui.haikalakif.com/docs/glass-switch) | Turns one thing on or off at once, for use inside a pane. |
| [Glass Slider](https://neoteric-ui.haikalakif.com/docs/glass-slider) | A value on a line, for use inside a pane. |
| [Glass Stepper](https://neoteric-ui.haikalakif.com/docs/glass-stepper) | A small number with less and more, for use inside a pane. |
| [Glass Calendar](https://neoteric-ui.haikalakif.com/docs/glass-calendar) | One day from a month. The lens rests on the chosen day. |
| [Glass Reel](https://neoteric-ui.haikalakif.com/docs/glass-reel) | Wheels to flick and drag. They turn under one lens and land on a row. |
| [Glass Date Reel](https://neoteric-ui.haikalakif.com/docs/glass-date-reel) | A date, a time or both, turned in on wheels. |

### Feedback

| Component | What it is |
|---|---|
| [Glass Toast](https://neoteric-ui.haikalakif.com/docs/glass-toast) | Short messages from anywhere in the app. |
| [Glass Alert](https://neoteric-ui.haikalakif.com/docs/glass-alert) | Something to know about this page, which stays until it is dealt with. |
| [Glass Progress](https://neoteric-ui.haikalakif.com/docs/glass-progress) | How far something has come, for use inside a pane. |
| [Glass Badge](https://neoteric-ui.haikalakif.com/docs/glass-badge) | A word or a number about the thing beside it. |

### Showpieces

| Component | What it is |
|---|---|
| [Glass Kanban](https://neoteric-ui.haikalakif.com/docs/glass-kanban) | Cards in columns. Drag one, and the lens shows where it will land. |
| [Glass Player](https://neoteric-ui.haikalakif.com/docs/glass-player) | What is playing, with its line and its buttons. |
| [Glass Controls](https://neoteric-ui.haikalakif.com/docs/glass-controls) | A control centre: switches with icons, and levels under them. |
| [Glass Notifications](https://neoteric-ui.haikalakif.com/docs/glass-notifications) | A pile that opens into a list. Drag one aside to dismiss it. |
| [Glass Switcher](https://neoteric-ui.haikalakif.com/docs/glass-switcher) | The open apps in a row over the page. The lens moves along until one is taken. |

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
