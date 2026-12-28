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
| `glass-split` | Two panes that share their room, with a handle to move the border. |

**Navigation**

| Item | What it is |
|---|---|
| `glass-dock` | A row of an app’s main places. A lens rests on the open one. |
| `glass-sidebar` | The places of an app in a column that folds to icons. |
| `glass-tabs` | Views of one thing in a single pane. The lens glides to the open one. |
| `glass-menu` | A button that opens a short list of actions. |
| `glass-command` | A command palette. Type to find an action, Enter to run it. |
| `glass-breadcrumbs` | The way back up from a page. |
| `glass-pagination` | Pages of a long list. The lens glides to the open one. |

**Forms**

| Item | What it is |
|---|---|
| `glass-button` | A button that lights up under the pointer. |
| `glass-hold` | A button to hold down. The colour fills it on the way, and drains when it is let go. |
| `glass-slide` | A knob of glass to push to the end of its track. Let go before that, and it glides back. |
| `glass-input` | A line of text to fill in, with room for help and for what is wrong. |
| `glass-textarea` | Several lines of text. It grows with what is written. |
| `glass-code` | A code from a message, one sign to a cell. The lens is the cursor. |
| `glass-select` | One choice from a list. The lens marks the option that Enter would take. |
| `glass-combobox` | One choice from a long list, found by typing part of it. |
| `glass-checkbox` | One thing to agree to or to pick, for use inside a pane. |
| `glass-radio` | One choice out of a few, all of them in sight. For use inside a pane. |
| `glass-segmented` | Two to five short choices side by side. The lens glides to the chosen one. |
| `glass-switch` | Turns one thing on or off at once, for use inside a pane. |
| `glass-slider` | A value on a line, for use inside a pane. |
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
| `glass-sortable` | Rows to put in order. The lens carries the lifted one, and the others make room. |
| `glass-kanban` | Cards in columns. Drag one, and the lens shows where it will land. |
| `glass-timeline` | A day of events. Drag one to another time, or stretch it from its lower edge. |

**Feedback**

| Item | What it is |
|---|---|
| `glass-toast` | Short messages from anywhere in the app. |
| `glass-alert` | Something to know about this page, which stays until it is dealt with. |
| `glass-progress` | How far something has come, for use inside a pane. |
| `glass-badge` | A word or a number about the thing beside it. |

**Showpieces**

| Item | What it is |
|---|---|
| `glass-loupe` | A round lens to drag over a picture. The glass itself magnifies it. |
| `glass-compare` | Two pictures and a handle of clear glass between them, which bends the seam. |
| `glass-deck` | A pile of cards to decide on. A card goes where it is thrown, and can be called back. |
| `glass-player` | What is playing, with its line and its buttons. |
| `glass-controls` | A control centre: switches with icons, and levels under them. |
| `glass-notifications` | A pile that opens into a list. Drag one aside to dismiss it. |
| `glass-switcher` | The open apps in a row over the page. The lens moves along until one is taken. |

## Rules

- Install the files. Never write them again from memory, and do not edit `components/neoteric/engine`.
- Glass bends only the backdrop of its scene, not other page content. Do not place it over scrolling text.
- Keep `paint` outside the component or in `useCallback`, so the backdrop is not painted again on every render.
- Style through props, `className` and `style`. Take text colours from `var(--glass-ink)` and `var(--glass-ink-soft)`.
- In Next.js, the file with the scene needs `'use client'`.
- The text in the examples is sample text. Write the user's own.
