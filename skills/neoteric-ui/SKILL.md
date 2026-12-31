---
name: neoteric-ui
description: Add glass surfaces (panes, windows, dialogs, drawers), navigation (docks, sidebars, tabs, menus, command palettes), form controls, toasts, alerts and progress to a React app with Neoteric UI. Use when someone asks for HyperGlass, glass, frosted or "liquid glass" components in React, or when a project already has components/neoteric.
---

# Neoteric UI

HyperGlass components for React that bend a backdrop with WebGL2. They are installed as source files, not as a package.

## Steps

1. If the tools of the `neoteric-ui` MCP server are there, use them: `neoteric_search_components`, then `neoteric_get_component`. Otherwise read https://neoteric-ui.haikalakif.com/llms.txt and open the page of each component you need. Those pages hold the current props and an example.
2. Install each one with shadcn: `npx shadcn@latest add HaikalAkif/neoteric-ui/<item>`.
   Without shadcn, copy them all: `npx degit HaikalAkif/neoteric-ui/src/components/neoteric src/components/neoteric`.
3. Wrap the area in one `GlassScene` and give it a `paint` function that draws the backdrop.
4. Put the components inside the scene, then look at the page in a browser.

## Which one

<!-- components: written by pnpm build -->
**Surfaces**

| Item | What it is |
|---|---|
| `glass-pane` | The base surface. Everything else is built on it. |
| `glass-window` | A pane with a title that can be moved, and that fits what it holds. |
| `glass-dialog` | Asks one thing over the whole page, which dims and waits. |
| `glass-drawer` | A tall pane that comes in from a side of the page, which dims and waits. |
| `glass-popover` | A button that opens a small pane beside it. The page stays usable. |
| `glass-tooltip` | A few words about a control, for the pointer and for the keyboard. |
| `glass-hover` | A closer look at a person, a place or a link, before anyone goes there. |
| `glass-accordion` | Questions and their answers. One is open at a time. |
| `glass-expand` | A card that grows into a window of its own, and goes back to its place. |
| `glass-stack` | Cards in a pile that opens into a list, and closes again. |
| `glass-swipe` | A row to pull aside for what can be done with it. Pull it all the way, and the outermost action runs. |
| `glass-split` | Two panes that share their room. The border between them can be dragged and flicked, and gives way at its limits. |

**Navigation**

| Item | What it is |
|---|---|
| `glass-header` | The head of a site. Its menus share one pane, which changes its size and place on the way from one to the next. |
| `glass-dock` | A row of an app’s main places. A lens rests on the open one. |
| `glass-toolbar` | Small actions side by side. The lens follows the pointer and the keyboard, and what is on stays filled. |
| `glass-sidebar` | The places of an app in a column that folds to icons. |
| `glass-tabs` | Views of one thing in a single pane. The lens glides to the open one. |
| `glass-menu` | A button that opens a short list of actions. |
| `glass-context` | Actions for something, at the place of a right click or a long press. |
| `glass-user-menu` | Who is signed in, and what they can do. |
| `glass-command` | A command palette. Type to find an action, Enter to run it. |
| `glass-search` | A round button that opens into a search field, and closes when it is left empty. |
| `glass-breadcrumbs` | The way back up from a page. A lens follows the pointer, and a long way folds in the middle. |
| `glass-pagination` | Pages of a long list. The lens glides to the open one. |
| `glass-bloom` | One round button whose actions bud off around it. Press and choose, or hold, slide to one and let go. |
| `glass-steps` | Where someone is on the way through a few steps. The line fills, and the lens rests on the open one. |

**Forms**

| Item | What it is |
|---|---|
| `glass-form` | A form from a list of fields. It says what is wrong beside each one, and goes to the first. |
| `glass-button` | A button that lights up under the pointer. |
| `glass-action` | A button for work that takes a moment. It turns, then says whether it worked. |
| `glass-hold` | A button to hold down. The colour fills it on the way, and drains when it is let go. |
| `glass-confirm` | A button that grows into a question, and asks it in its own place instead of over the page. |
| `glass-slide` | A knob of glass to push to the end of its track. Let go before that, and it glides back. |
| `glass-input` | A line of text to fill in, with room for help and for what is wrong. |
| `glass-edit` | Text to change where it stands. It takes the size and the weight of the text around it. |
| `glass-textarea` | Several lines of text. It grows with what is written. |
| `glass-money` | An amount of money. It is grouped while it is typed, and the cursor stays where it was. |
| `glass-password` | A password that can be looked at, with its rules ticked off while it is typed. |
| `glass-code` | A code from a message, one sign to a cell. The lens is the cursor. |
| `glass-tags` | Words to add one by one. Enter or a comma adds one, and Backspace takes the last away. |
| `glass-select` | One choice from a list. The lens marks the option that Enter would take. |
| `glass-picks` | Several choices from a list. It stays open while they are ticked, and the field says what was taken. |
| `glass-combobox` | One choice from a long list, found by typing part of it. |
| `glass-checkbox` | One thing to agree to or to pick, for use inside a pane. |
| `glass-radio` | One choice out of a few, all of them in sight. For use inside a pane. |
| `glass-options` | One choice out of a few that need a line of explanation. The lens moves from card to card. |
| `glass-rating` | Stars to give. They rise one after the other on the way to the one that is meant. |
| `glass-chips` | Short words to turn on and off, for example to narrow a list. |
| `glass-segmented` | Two to five short choices side by side. The lens glides to the chosen one. |
| `glass-switch` | Turns one thing on or off at once, for use inside a pane. |
| `glass-slider` | A value on a line that gives way when it is pulled past its end, for use inside a pane. |
| `glass-range` | From one value to another on a line, for use inside a pane. |
| `glass-ruler` | A tape of lines to pull along under a lens. Throw it and it runs on, then lands on a line. |
| `glass-histogram` | A range over what there is to find in it. The bars inside light up, and those outside step back. |
| `glass-dial` | A knob to turn. The lens is its notch, and it stops at both ends. |
| `glass-stepper` | A small number with less and more, for use inside a pane. |
| `glass-quantity` | A button that adds one, and grows into less and more around the number. The plus stays under the finger. |
| `glass-calendar` | One day from a month. The lens rests on the chosen day. |
| `glass-dates` | From one day to another. One month, or two where there is room, with the days between drawn as one band. |
| `glass-reel` | Wheels to flick and drag. They turn under one lens and land on a row. |
| `glass-date-reel` | A date, a time or both, turned in on wheels. |
| `glass-color` | A colour from an area, a line of hues, or its own code. |
| `glass-drop` | A place to drop files on, or to press and choose them. |
| `glass-signature` | A place to sign with a finger, a pen or a mouse. Whoever cannot draw can write their name instead. |

**Data**

| Item | What it is |
|---|---|
| `glass-metric` | One number that matters. Its digits roll when it changes, and a small line says how it got there. |
| `glass-table` | Rows and columns. A press on a heading puts the rows in order. |
| `glass-tree` | Things inside things. The lens rests on the chosen one. |
| `glass-tree-table` | A table whose rows hold more rows. |
| `glass-sortable` | Rows to put in order. The lens carries the lifted one, and the others make room. |
| `glass-kanban` | Cards in columns. Drag one, and the lens shows where it will land. |
| `glass-timeline` | A day of events. Drag one to another time, or stretch it from its lower edge. |
| `glass-activity` | What happened, one after the other, and what is still to come. |
| `glass-heatmap` | Many days at once, one square each. The lens goes to the day that is looked at. |
| `glass-line` | A line chart. The lens stands on the place that is looked at. |
| `glass-bars` | One measure side by side. The lens stands on the bar that is looked at, and its number rolls to the top. |
| `glass-donut` | What a whole is made of, with every value beside its name. |
| `glass-gauge` | Where a value stands on its scale. The lens is the end of the line. |
| `glass-rings` | Goals as rings that close. One that is passed goes on over its own start. |
| `glass-usage` | How much of a limit is used, and what for. |
| `glass-avatars` | Who is in on it. The faces overlap, and make room for the one that is looked at. |

**Feedback**

| Item | What it is |
|---|---|
| `glass-toast` | Short messages from anywhere in the app. |
| `glass-alert` | Something to know about this page, which stays until it is dealt with. |
| `glass-progress` | How far something has come, for use inside a pane. |
| `glass-checklist` | A few things to do before something else can happen. The ring fills, and a line runs through what is done. |
| `glass-skeleton` | The shape of what is on its way. A band of light runs over it, and the real thing comes into focus in its place. |
| `glass-countdown` | The time that is left until something. Only the numbers that change move. |
| `glass-badge` | A word or a number about the thing beside it. |
| `glass-reactions` | An answer in one press. The sign jumps, throws a few drops, and its number rolls on. |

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
| `glass-tilt` | A card that leans towards the pointer while colours run over its foil, and turns over. |
| `glass-ticket` | A ticket whose stub tears off along its holes, one after the other. Let go too early, and it settles back. |
| `glass-coverflow` | Pictures standing one behind the other. Throw them along, and the one in front turns to you and says its name. |
<!-- /components -->

## Rules

<!-- rules: written by pnpm build -->
- Install the files. Never write them again from memory, and do not edit `components/neoteric/engine`: the look depends on exact numbers in it.
- Put every component inside one `GlassScene` for the whole page. Without a scene it falls back to CSS glass.
- Glass bends only the backdrop of its scene, not other page content. Do not place it over scrolling text.
- Keep `paint` outside the component or in `useCallback`, so the backdrop is not painted again on every render.
- Set the glass once for the whole app, on the scene: `look={{ frost, tint, refraction, saturation }}` from 0 to 100, `appearance`, and `corners` (0 is square, 1 as designed, 2 twice as round).
- Style through props, `className` and `style`. Take text colours from `var(--glass-ink)` and `var(--glass-ink-soft)`.
- In Next.js, the file with the scene needs `'use client'`.
- The text and data in the examples are samples. Write the user’s own.
<!-- /rules -->
