# Neoteric UI

**HyperGlass components for React that really bend what is behind them.** Drawn in WebGL2, readable on any backdrop, and with no dependencies beyond React.

[![Tests](https://github.com/HaikalAkif/neoteric-ui/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/HaikalAkif/neoteric-ui/actions/workflows/test.yml)
[![MIT licence](https://img.shields.io/badge/licence-MIT-14586a)](LICENSE)
[![React 19](https://img.shields.io/badge/react-19-14586a)](https://react.dev)
[![100 components](https://img.shields.io/badge/components-100-b5402c)](https://neoteric-ui.haikalakif.com/gallery)

[![The gallery: glass components drift over one landscape, which changes from dunes to silk and from dark to light](.github/pictures/tour.webp)](https://neoteric-ui.haikalakif.com/gallery)

**[Website](https://neoteric-ui.haikalakif.com)** · **[Gallery](https://neoteric-ui.haikalakif.com/gallery)** · **[Showcase](https://neoteric-ui.haikalakif.com/showcase)** · **[Get started](https://neoteric-ui.haikalakif.com/docs)** · **[Lab](https://neoteric-ui.haikalakif.com/lab)** · **[Changelog](https://neoteric-ui.haikalakif.com/changelog)**

## Why this one

- **Real refraction.** The glass is clear in the middle and bends the backdrop at its rim, with a lens that glides to what is selected. It is not a blur with a border.
- **Text stays readable.** Each pane measures the colours behind it and adds just enough dark or light. It aims above 4.5:1.
- **The code is yours.** You copy the source into your project. There is no package to wait for, and nothing to install beyond React.
- **For everyone.** Every component works from the keyboard and respects the reduced motion setting. Without WebGL2 it falls back to CSS glass.
- **Quiet.** Nothing is drawn while nothing moves.

> Version 1.0. Tested in Chromium, Firefox and WebKit. Names and props only change with a new major version.

## Start in two minutes

You need React 19.

**1. Add a component.** In a project that uses [shadcn](https://ui.shadcn.com), by name:

```sh
npx shadcn@latest add HaikalAkif/neoteric-ui/glass-dock
```

In any other React project, copy the whole set. It does not need Tailwind:

```sh
npx degit HaikalAkif/neoteric-ui/src/components/neoteric src/components/neoteric
```

**2. Put it in a scene.** A scene paints the backdrop, and every pane inside bends it:

<!-- scene: written by pnpm build -->
```tsx
'use client'

import { GlassPane } from '@/components/neoteric/glass-pane'
import { GlassScene } from '@/components/neoteric/glass-scene'

// Draws the backdrop: an evening sky with a low sun.
const paint = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
  const sky = ctx.createLinearGradient(0, 0, width, height)
  sky.addColorStop(0, '#0b1d2a')
  sky.addColorStop(1, '#d8643a')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = '#f3b27a'
  ctx.arc(width / 2, height * 0.74, 110, 0, Math.PI * 2)
  ctx.fill()
}

export default function Page() {
  return (
    <GlassScene
      paint={paint}
      style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}
    >
      <GlassPane style={{ padding: '32px 40px' }}>
        Hello from behind the glass
      </GlassPane>
    </GlassScene>
  )
}
```
<!-- /scene -->

A web page cannot read the pixels behind an element, so the glass bends the backdrop that its scene owns, not other page content. [Scenes and stages](https://neoteric-ui.haikalakif.com/docs/scenes) shows how to use a picture or a moving backdrop.

**3. Make the glass your own.** Every preview in the [docs](https://neoteric-ui.haikalakif.com/docs/glass-dock) has a *Tune the glass* button: frost, tint, bend, colour and corners, with the code to copy.

## The components

All live in the [gallery](https://neoteric-ui.haikalakif.com/gallery), and all at work in one website: the [showcase](https://neoteric-ui.haikalakif.com/showcase), a museum with 26 real paintings, tickets and a staff desk.

[![The showcase: a painting fills the page, with a header, a tape of hours and buttons of glass over it](.github/pictures/showcase.webp)](https://neoteric-ui.haikalakif.com/showcase)

<!-- components: written by pnpm build -->
<details>
<summary><b>Surfaces</b> (12)</summary>

| Component | What it is |
|---|---|
| [Glass Pane](https://neoteric-ui.haikalakif.com/docs/glass-pane) | The base surface. Everything else is built on it. |
| [Glass Window](https://neoteric-ui.haikalakif.com/docs/glass-window) | A pane with a title that can be moved, and that fits what it holds. |
| [Glass Dialog](https://neoteric-ui.haikalakif.com/docs/glass-dialog) | Asks one thing over the whole page, which dims and waits. |
| [Glass Drawer](https://neoteric-ui.haikalakif.com/docs/glass-drawer) | A tall pane that comes in from a side of the page, which dims and waits. |
| [Glass Popover](https://neoteric-ui.haikalakif.com/docs/glass-popover) | A button that opens a small pane beside it. The page stays usable. |
| [Glass Tooltip](https://neoteric-ui.haikalakif.com/docs/glass-tooltip) | A few words about a control, for the pointer and for the keyboard. |
| [Glass Hover](https://neoteric-ui.haikalakif.com/docs/glass-hover) | A closer look at a person, a place or a link, before anyone goes there. |
| [Glass Accordion](https://neoteric-ui.haikalakif.com/docs/glass-accordion) | Questions and their answers. One is open at a time. |
| [Glass Expand](https://neoteric-ui.haikalakif.com/docs/glass-expand) | A card that grows into a window of its own, and goes back to its place. |
| [Glass Stack](https://neoteric-ui.haikalakif.com/docs/glass-stack) | Cards in a pile that opens into a list, and closes again. |
| [Glass Swipe](https://neoteric-ui.haikalakif.com/docs/glass-swipe) | A row to pull aside for what can be done with it. Pull it all the way, and the outermost action runs. |
| [Glass Split](https://neoteric-ui.haikalakif.com/docs/glass-split) | Two panes that share their room. The border between them can be dragged and flicked, and gives way at its limits. |

</details>

<details>
<summary><b>Navigation</b> (14)</summary>

| Component | What it is |
|---|---|
| [Glass Header](https://neoteric-ui.haikalakif.com/docs/glass-header) | The head of a site. Its menus share one pane, which changes its size and place on the way from one to the next. |
| [Glass Dock](https://neoteric-ui.haikalakif.com/docs/glass-dock) | A row of an app’s main places. A lens rests on the open one. |
| [Glass Toolbar](https://neoteric-ui.haikalakif.com/docs/glass-toolbar) | Small actions side by side. The lens follows the pointer and the keyboard, and what is on stays filled. |
| [Glass Sidebar](https://neoteric-ui.haikalakif.com/docs/glass-sidebar) | The places of an app in a column that folds to icons. |
| [Glass Tabs](https://neoteric-ui.haikalakif.com/docs/glass-tabs) | Views of one thing in a single pane. The lens glides to the open one. |
| [Glass Menu](https://neoteric-ui.haikalakif.com/docs/glass-menu) | A button that opens a short list of actions. |
| [Glass Context](https://neoteric-ui.haikalakif.com/docs/glass-context) | Actions for something, at the place of a right click or a long press. |
| [Glass User Menu](https://neoteric-ui.haikalakif.com/docs/glass-user-menu) | Who is signed in, and what they can do. |
| [Glass Command](https://neoteric-ui.haikalakif.com/docs/glass-command) | A command palette. Type to find an action, Enter to run it. |
| [Glass Search](https://neoteric-ui.haikalakif.com/docs/glass-search) | A round button that opens into a search field, and closes when it is left empty. |
| [Glass Breadcrumbs](https://neoteric-ui.haikalakif.com/docs/glass-breadcrumbs) | The way back up from a page. A lens follows the pointer, and a long way folds in the middle. |
| [Glass Pagination](https://neoteric-ui.haikalakif.com/docs/glass-pagination) | Pages of a long list. The lens glides to the open one. |
| [Glass Bloom](https://neoteric-ui.haikalakif.com/docs/glass-bloom) | One round button whose actions bud off around it. Press and choose, or hold, slide to one and let go. |
| [Glass Steps](https://neoteric-ui.haikalakif.com/docs/glass-steps) | Where someone is on the way through a few steps. The line fills, and the lens rests on the open one. |

</details>

<details>
<summary><b>Forms</b> (37)</summary>

| Component | What it is |
|---|---|
| [Glass Form](https://neoteric-ui.haikalakif.com/docs/glass-form) | A form from a list of fields. It says what is wrong beside each one, and goes to the first. |
| [Glass Button](https://neoteric-ui.haikalakif.com/docs/glass-button) | A button that lights up under the pointer. |
| [Glass Action](https://neoteric-ui.haikalakif.com/docs/glass-action) | A button for work that takes a moment. It turns, then says whether it worked. |
| [Glass Hold](https://neoteric-ui.haikalakif.com/docs/glass-hold) | A button to hold down. The colour fills it on the way, and drains when it is let go. |
| [Glass Confirm](https://neoteric-ui.haikalakif.com/docs/glass-confirm) | A button that grows into a question, and asks it in its own place instead of over the page. |
| [Glass Slide](https://neoteric-ui.haikalakif.com/docs/glass-slide) | A knob of glass to push to the end of its track. Let go before that, and it glides back. |
| [Glass Input](https://neoteric-ui.haikalakif.com/docs/glass-input) | A line of text to fill in, with room for help and for what is wrong. |
| [Glass Edit](https://neoteric-ui.haikalakif.com/docs/glass-edit) | Text to change where it stands. It takes the size and the weight of the text around it. |
| [Glass Textarea](https://neoteric-ui.haikalakif.com/docs/glass-textarea) | Several lines of text. It grows with what is written. |
| [Glass Money](https://neoteric-ui.haikalakif.com/docs/glass-money) | An amount of money. It is grouped while it is typed, and the cursor stays where it was. |
| [Glass Password](https://neoteric-ui.haikalakif.com/docs/glass-password) | A password that can be looked at, with its rules ticked off while it is typed. |
| [Glass Code](https://neoteric-ui.haikalakif.com/docs/glass-code) | A code from a message, one sign to a cell. The lens is the cursor. |
| [Glass Tags](https://neoteric-ui.haikalakif.com/docs/glass-tags) | Words to add one by one. Enter or a comma adds one, and Backspace takes the last away. |
| [Glass Select](https://neoteric-ui.haikalakif.com/docs/glass-select) | One choice from a list. The lens marks the option that Enter would take. |
| [Glass Picks](https://neoteric-ui.haikalakif.com/docs/glass-picks) | Several choices from a list. It stays open while they are ticked, and the field says what was taken. |
| [Glass Combobox](https://neoteric-ui.haikalakif.com/docs/glass-combobox) | One choice from a long list, found by typing part of it. |
| [Glass Checkbox](https://neoteric-ui.haikalakif.com/docs/glass-checkbox) | One thing to agree to or to pick, for use inside a pane. |
| [Glass Radio](https://neoteric-ui.haikalakif.com/docs/glass-radio) | One choice out of a few, all of them in sight. For use inside a pane. |
| [Glass Options](https://neoteric-ui.haikalakif.com/docs/glass-options) | One choice out of a few that need a line of explanation. The lens moves from card to card. |
| [Glass Rating](https://neoteric-ui.haikalakif.com/docs/glass-rating) | Stars to give. They rise one after the other on the way to the one that is meant. |
| [Glass Chips](https://neoteric-ui.haikalakif.com/docs/glass-chips) | Short words to turn on and off, for example to narrow a list. |
| [Glass Segmented](https://neoteric-ui.haikalakif.com/docs/glass-segmented) | Two to five short choices side by side. The lens glides to the chosen one. |
| [Glass Switch](https://neoteric-ui.haikalakif.com/docs/glass-switch) | Turns one thing on or off at once, for use inside a pane. |
| [Glass Slider](https://neoteric-ui.haikalakif.com/docs/glass-slider) | A value on a line that gives way when it is pulled past its end, for use inside a pane. |
| [Glass Range](https://neoteric-ui.haikalakif.com/docs/glass-range) | From one value to another on a line, for use inside a pane. |
| [Glass Ruler](https://neoteric-ui.haikalakif.com/docs/glass-ruler) | A tape of lines to pull along under a lens. Throw it and it runs on, then lands on a line. |
| [Glass Histogram](https://neoteric-ui.haikalakif.com/docs/glass-histogram) | A range over what there is to find in it. The bars inside light up, and those outside step back. |
| [Glass Dial](https://neoteric-ui.haikalakif.com/docs/glass-dial) | A knob to turn. The lens is its notch, and it stops at both ends. |
| [Glass Stepper](https://neoteric-ui.haikalakif.com/docs/glass-stepper) | A small number with less and more, for use inside a pane. |
| [Glass Quantity](https://neoteric-ui.haikalakif.com/docs/glass-quantity) | A button that adds one, and grows into less and more around the number. The plus stays under the finger. |
| [Glass Calendar](https://neoteric-ui.haikalakif.com/docs/glass-calendar) | One day from a month. The lens rests on the chosen day. |
| [Glass Dates](https://neoteric-ui.haikalakif.com/docs/glass-dates) | From one day to another. One month, or two where there is room, with the days between drawn as one band. |
| [Glass Reel](https://neoteric-ui.haikalakif.com/docs/glass-reel) | Wheels to flick and drag. They turn under one lens and land on a row. |
| [Glass Date Reel](https://neoteric-ui.haikalakif.com/docs/glass-date-reel) | A date, a time or both, turned in on wheels. |
| [Glass Color](https://neoteric-ui.haikalakif.com/docs/glass-color) | A colour from an area, a line of hues, or its own code. |
| [Glass Drop](https://neoteric-ui.haikalakif.com/docs/glass-drop) | A place to drop files on, or to press and choose them. |
| [Glass Signature](https://neoteric-ui.haikalakif.com/docs/glass-signature) | A place to sign with a finger, a pen or a mouse. Whoever cannot draw can write their name instead. |

</details>

<details>
<summary><b>Data</b> (16)</summary>

| Component | What it is |
|---|---|
| [Glass Metric](https://neoteric-ui.haikalakif.com/docs/glass-metric) | One number that matters. Its digits roll when it changes, and a small line says how it got there. |
| [Glass Table](https://neoteric-ui.haikalakif.com/docs/glass-table) | Rows and columns. A press on a heading puts the rows in order. |
| [Glass Tree](https://neoteric-ui.haikalakif.com/docs/glass-tree) | Things inside things. The lens rests on the chosen one. |
| [Glass Tree Table](https://neoteric-ui.haikalakif.com/docs/glass-tree-table) | A table whose rows hold more rows. |
| [Glass Sortable](https://neoteric-ui.haikalakif.com/docs/glass-sortable) | Rows to put in order. The lens carries the lifted one, and the others make room. |
| [Glass Kanban](https://neoteric-ui.haikalakif.com/docs/glass-kanban) | Cards in columns. Drag one, and the lens shows where it will land. |
| [Glass Timeline](https://neoteric-ui.haikalakif.com/docs/glass-timeline) | A day of events. Drag one to another time, or stretch it from its lower edge. |
| [Glass Activity](https://neoteric-ui.haikalakif.com/docs/glass-activity) | What happened, one after the other, and what is still to come. |
| [Glass Heatmap](https://neoteric-ui.haikalakif.com/docs/glass-heatmap) | Many days at once, one square each. The lens goes to the day that is looked at. |
| [Glass Line](https://neoteric-ui.haikalakif.com/docs/glass-line) | A line chart. The lens stands on the place that is looked at. |
| [Glass Bars](https://neoteric-ui.haikalakif.com/docs/glass-bars) | One measure side by side. The lens stands on the bar that is looked at, and its number rolls to the top. |
| [Glass Donut](https://neoteric-ui.haikalakif.com/docs/glass-donut) | What a whole is made of, with every value beside its name. |
| [Glass Gauge](https://neoteric-ui.haikalakif.com/docs/glass-gauge) | Where a value stands on its scale. The lens is the end of the line. |
| [Glass Rings](https://neoteric-ui.haikalakif.com/docs/glass-rings) | Goals as rings that close. One that is passed goes on over its own start. |
| [Glass Usage](https://neoteric-ui.haikalakif.com/docs/glass-usage) | How much of a limit is used, and what for. |
| [Glass Avatars](https://neoteric-ui.haikalakif.com/docs/glass-avatars) | Who is in on it. The faces overlap, and make room for the one that is looked at. |

</details>

<details>
<summary><b>Feedback</b> (8)</summary>

| Component | What it is |
|---|---|
| [Glass Toast](https://neoteric-ui.haikalakif.com/docs/glass-toast) | Short messages from anywhere in the app. |
| [Glass Alert](https://neoteric-ui.haikalakif.com/docs/glass-alert) | Something to know about this page, which stays until it is dealt with. |
| [Glass Progress](https://neoteric-ui.haikalakif.com/docs/glass-progress) | How far something has come, for use inside a pane. |
| [Glass Checklist](https://neoteric-ui.haikalakif.com/docs/glass-checklist) | A few things to do before something else can happen. The ring fills, and a line runs through what is done. |
| [Glass Skeleton](https://neoteric-ui.haikalakif.com/docs/glass-skeleton) | The shape of what is on its way. A band of light runs over it, and the real thing comes into focus in its place. |
| [Glass Countdown](https://neoteric-ui.haikalakif.com/docs/glass-countdown) | The time that is left until something. Only the numbers that change move. |
| [Glass Badge](https://neoteric-ui.haikalakif.com/docs/glass-badge) | A word or a number about the thing beside it. |
| [Glass Reactions](https://neoteric-ui.haikalakif.com/docs/glass-reactions) | An answer in one press. The sign jumps, throws a few drops, and its number rolls on. |

</details>

<details>
<summary><b>Showpieces</b> (13)</summary>

| Component | What it is |
|---|---|
| [Glass Loupe](https://neoteric-ui.haikalakif.com/docs/glass-loupe) | A round lens to drag over a picture. The glass itself magnifies it. |
| [Glass Compare](https://neoteric-ui.haikalakif.com/docs/glass-compare) | Two pictures and a handle of clear glass between them, which bends the seam. |
| [Glass Carousel](https://neoteric-ui.haikalakif.com/docs/glass-carousel) | Slides side by side. It scrolls like any page, and the lens glides over the dots. |
| [Glass Wallet](https://neoteric-ui.haikalakif.com/docs/glass-wallet) | Cards that lie over each other with their titles in sight. A press takes one out. |
| [Glass Deck](https://neoteric-ui.haikalakif.com/docs/glass-deck) | A pile of cards to decide on. A card goes where it is thrown, and can be called back. |
| [Glass Chat](https://neoteric-ui.haikalakif.com/docs/glass-chat) | A conversation with an AI. The answer grows word by word, and the lens is where you write. |
| [Glass Player](https://neoteric-ui.haikalakif.com/docs/glass-player) | What is playing, with its line and its buttons. |
| [Glass Controls](https://neoteric-ui.haikalakif.com/docs/glass-controls) | A control centre: switches with icons, and levels under them. |
| [Glass Notifications](https://neoteric-ui.haikalakif.com/docs/glass-notifications) | A pile that opens into a list. Drag one aside to dismiss it. |
| [Glass Switcher](https://neoteric-ui.haikalakif.com/docs/glass-switcher) | The open apps in a row over the page. The lens moves along until one is taken. |
| [Glass Tilt](https://neoteric-ui.haikalakif.com/docs/glass-tilt) | A card that leans towards the pointer while colours run over its foil, and turns over. |
| [Glass Ticket](https://neoteric-ui.haikalakif.com/docs/glass-ticket) | A ticket whose stub tears off along its holes, one after the other. Let go too early, and it settles back. |
| [Glass Coverflow](https://neoteric-ui.haikalakif.com/docs/glass-coverflow) | Pictures standing one behind the other. Throw them along, and the one in front turns to you and says its name. |

</details>
<!-- /components -->

## For Clankers

Connect the [MCP server](https://neoteric-ui.haikalakif.com/docs/mcp), and your clanker looks up components, props and examples by itself. In Claude Code:

```sh
claude mcp add --transport http neoteric-ui https://neoteric-ui.haikalakif.com/mcp
```

Codex, Cursor and VS Code work too. Or add the skill, which needs no server: `npx skills add HaikalAkif/neoteric-ui`.

## Fork it and change it

```sh
git clone https://github.com/HaikalAkif/neoteric-ui   # or your fork
cd neoteric-ui
pnpm install
pnpm dev      # the site, with /lab for trying your own picture
pnpm build    # checks the types and writes the site to dist/client
pnpm check    # types and lint
pnpm test     # opens every component in three browsers, after a build
```

You need Node 24 or newer and [pnpm](https://pnpm.io).

| Folder | Holds |
|---|---|
| [src/components/neoteric](src/components/neoteric) | The components. This is what people install. |
| [src/components/neoteric/engine](src/components/neoteric/engine) | What draws the glass: shaders, springs and contrast |
| [src/docs](src/docs) | Everything the docs say, and the demos they show |
| [src/site](src/site), [src/home](src/home), [src/lab](src/lab) | The website |
| [src/mcp](src/mcp) | The MCP server |
| [tests](tests) | The tests |
| [skills](skills) | The skill for clankers |

Found a bug, or have an idea? [Open an issue](https://github.com/HaikalAkif/neoteric-ui/issues/new/choose).

## Licence and credits

[MIT](LICENSE) © HaikalAkif

The material is ported from HyperGlass in [rustyfiles](https://github.com/gelenmedya/rustyfiles), which builds on [amazing-glass](https://github.com/tomacco/amazing-glass). Their licences are [kept with the code](src/components/neoteric/engine/THIRD-PARTY-NOTICES.md).
