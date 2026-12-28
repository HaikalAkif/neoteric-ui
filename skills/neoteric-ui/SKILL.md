---
name: neoteric-ui
description: Add glass panes, docks, command palettes, windows, dialogs, menus, tabs, toasts, buttons, inputs, selects, popovers, tooltips, sidebars, sliders and switches to a React app with Neoteric UI. Use when someone asks for glass, frosted or "liquid glass" components in React, or when a project already has components/neoteric.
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

| Need | Item |
|---|---|
| Any surface | `glass-pane` |
| Move between places in an app | `glass-dock` |
| Search every action | `glass-command` |
| A window to drag around | `glass-window` |
| A main action | `glass-button` |
| Views of one thing | `glass-tabs` |
| A few actions on one thing | `glass-menu` |
| A question that must be answered | `glass-dialog` |
| Say that something worked | `glass-toast` |
| A value by feel | `glass-slider` |
| A setting, on or off | `glass-switch` |
| Short text | `glass-input` |
| One choice from a longer list | `glass-select` |
| A few settings beside a button | `glass-popover` |
| A few words about a control | `glass-tooltip` |
| The places of a larger app | `glass-sidebar` |

## Rules

- Install the files. Never write them again from memory, and do not edit `components/neoteric/engine`.
- Glass bends only the backdrop of its scene, not other page content. Do not place it over scrolling text.
- Keep `paint` outside the component or in `useCallback`, so the backdrop is not painted again on every render.
- Style through props, `className` and `style`. Take text colours from `var(--glass-ink)` and `var(--glass-ink-soft)`.
- In Next.js, the file with the scene needs `'use client'`.
- The text in the examples is sample text. Write the user's own.
