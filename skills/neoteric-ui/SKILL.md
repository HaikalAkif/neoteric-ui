---
name: neoteric-ui
description: Add glass surfaces (panes, windows, dialogs, drawers), navigation (docks, sidebars, tabs, menus, command palettes), form controls, toasts, alerts and progress to a React app with Neoteric UI. Use when someone asks for glass, frosted or "liquid glass" components in React, or when a project already has components/neoteric.
---

# Neoteric UI

Glass components for React that bend a backdrop with WebGL2. They are installed as source files, not as a package.

## Steps

1. Read https://neoteric-ui.haikalakif.com/llms.txt and open the page of each component you need. Those pages hold the current props and an example.
2. Install each one with shadcn: `npx shadcn@latest add HaikalAkif/neoteric-ui/<item>`.
   Without shadcn, copy them all: `npx degit HaikalAkif/neoteric-ui/src/components/neoteric src/components/neoteric`.
3. Wrap the area in one `GlassScene` and give it a `paint` function that draws the backdrop.
4. Put the components inside the scene, then look at the page in a browser.

## Which one

**Surfaces**

| Item | What it is |
|---|---|
| `glass-pane` | The base surface. Everything else is built on it. |
| `glass-window` | A pane with a title that can be moved, and that fits what it holds. |
| `glass-dialog` | Asks one thing over the whole page, which dims and waits. |
| `glass-drawer` | A tall pane that comes in from a side of the page, which dims and waits. |
| `glass-popover` | A button that opens a small pane beside it. The page stays usable. |
| `glass-tooltip` | A few words about a control, for the pointer and for the keyboard. |
| `glass-accordion` | Questions and their answers. One is open at a time. |
| `glass-expand` | A card that grows into a window of its own, and goes back to its place. |
| `glass-stack` | Cards in a pile that opens into a list, and closes again. |
| `glass-split` | Two panes that share their room, with a handle to move the border. |

**Navigation**

| Item | What it is |
|---|---|
| `glass-dock` | A row of an app’s main places. A lens rests on the open one. |
| `glass-sidebar` | The places of an app in a column that folds to icons. |
| `glass-tabs` | Views of one thing in a single pane. The lens glides to the open one. |
| `glass-menu` | A button that opens a short list of actions. |
| `glass-user-menu` | Who is signed in, and what they can do. |
| `glass-command` | A command palette. Type to find an action, Enter to run it. |
| `glass-search` | A round button that opens into a search field, and closes when it is left empty. |
| `glass-breadcrumbs` | The way back up from a page. |
| `glass-pagination` | Pages of a long list. The lens glides to the open one. |

**Forms**

| Item | What it is |
|---|---|
| `glass-form` | A form from a list of fields. It says what is wrong beside each one, and goes to the first. |
| `glass-button` | A button that lights up under the pointer. |
| `glass-action` | A button for work that takes a moment. It turns, then says whether it worked. |
| `glass-hold` | A button to hold down. The colour fills it on the way, and drains when it is let go. |
| `glass-slide` | A knob of glass to push to the end of its track. Let go before that, and it glides back. |
| `glass-input` | A line of text to fill in, with room for help and for what is wrong. |
| `glass-textarea` | Several lines of text. It grows with what is written. |
| `glass-money` | An amount of money. It is grouped while it is typed, and the cursor stays where it was. |
| `glass-password` | A password that can be looked at, with its rules ticked off while it is typed. |
| `glass-code` | A code from a message, one sign to a cell. The lens is the cursor. |
| `glass-tags` | Words to add one by one. Enter or a comma adds one, and Backspace takes the last away. |
| `glass-select` | One choice from a list. The lens marks the option that Enter would take. |
| `glass-combobox` | One choice from a long list, found by typing part of it. |
| `glass-checkbox` | One thing to agree to or to pick, for use inside a pane. |
| `glass-radio` | One choice out of a few, all of them in sight. For use inside a pane. |
| `glass-chips` | Short words to turn on and off, for example to narrow a list. |
| `glass-segmented` | Two to five short choices side by side. The lens glides to the chosen one. |
| `glass-switch` | Turns one thing on or off at once, for use inside a pane. |
| `glass-slider` | A value on a line that gives way when it is pulled past its end, for use inside a pane. |
| `glass-range` | From one value to another on a line, for use inside a pane. |
| `glass-dial` | A knob to turn. The lens is its notch, and it stops at both ends. |
| `glass-stepper` | A small number with less and more, for use inside a pane. |
| `glass-calendar` | One day from a month. The lens rests on the chosen day. |
| `glass-reel` | Wheels to flick and drag. They turn under one lens and land on a row. |
| `glass-date-reel` | A date, a time or both, turned in on wheels. |
| `glass-color` | A colour from an area, a line of hues, or its own code. |
| `glass-drop` | A place to drop files on, or to press and choose them. |

**Data**

| Item | What it is |
|---|---|
| `glass-table` | Rows and columns. A press on a heading puts the rows in order. |
| `glass-tree` | Things inside things. The lens rests on the chosen one. |
| `glass-tree-table` | A table whose rows hold more rows. |
| `glass-sortable` | Rows to put in order. The lens carries the lifted one, and the others make room. |
| `glass-kanban` | Cards in columns. Drag one, and the lens shows where it will land. |
| `glass-timeline` | A day of events. Drag one to another time, or stretch it from its lower edge. |
| `glass-activity` | What happened, one after the other, and what is still to come. |
| `glass-line` | A line chart. The lens stands on the place that is looked at. |
| `glass-donut` | What a whole is made of, with every value beside its name. |
| `glass-gauge` | Where a value stands on its scale. The lens is the end of the line. |
| `glass-usage` | How much of a limit is used, and what for. |

**Feedback**

| Item | What it is |
|---|---|
| `glass-toast` | Short messages from anywhere in the app. |
| `glass-alert` | Something to know about this page, which stays until it is dealt with. |
| `glass-progress` | How far something has come, for use inside a pane. |
| `glass-countdown` | The time that is left until something. Only the numbers that change move. |
| `glass-badge` | A word or a number about the thing beside it. |

**Showpieces**

| Item | What it is |
|---|---|
| `glass-loupe` | A round lens to drag over a picture. The glass itself magnifies it. |
| `glass-compare` | Two pictures and a handle of clear glass between them, which bends the seam. |
| `glass-carousel` | Slides side by side. It scrolls like any page, and the lens glides over the dots. |
| `glass-wallet` | Cards that lie over each other with their titles in sight. A press takes one out. |
| `glass-deck` | A pile of cards to decide on. A card goes where it is thrown, and can be called back. |
| `glass-chat` | A conversation with an AI. The answer grows word by word, and the lens is where you write. |
| `glass-player` | What is playing, with its line and its buttons. |
| `glass-controls` | A control centre: switches with icons, and levels under them. |
| `glass-notifications` | A pile that opens into a list. Drag one aside to dismiss it. |
| `glass-switcher` | The open apps in a row over the page. The lens moves along until one is taken. |

## Rules

- Install the files. Never write them again from memory, and do not edit `components/neoteric/engine`.
- Glass bends only the backdrop of its scene, not other page content. Do not place it over scrolling text.
- Keep `paint` outside the component or in `useCallback`, so the backdrop is not painted again on every render.
- Set the glass once for the whole app, on the scene: `look={{ frost, tint, refraction, saturation }}` from 0 to 100, `appearance`, and `corners` (0 is square, 1 as designed, 2 twice as round).
- Style through props, `className` and `style`. Take text colours from `var(--glass-ink)` and `var(--glass-ink-soft)`.
- In Next.js, the file with the scene needs `'use client'`.
- The text in the examples is sample text. Write the user's own.
