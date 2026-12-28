# Neoteric UI: research and plan

Status, 28 Dec 2026: the glass, a landing page, four components with docs, and one-command installation are
built. The site is not hosted yet. Run it with `pnpm dev`: `/`, `/docs` and `/lab`.
Decided: the brand is Neoteric UI, free and open source, open to contributors.

## 1. The idea

A React component library that brings the HyperGlass look to the web: large, dark, nearly clear panes
that bend what is behind them only at the rim, with a sharp lens gliding inside to mark the selection.

Liquid Glass UI already covers small glass controls (buttons, switches, sliders). We start from the other
end, with **surfaces**: window, dock, command palette, sidebar, control centre. Small controls follow, in
the same material.

## 2. What the references do

| | Liquid Glass UI | Arc UI | Sakuga VFX | HyperGlass (rustyfiles) |
|---|---|---|---|---|
| What it is | Glass controls for React | Large general React library | Anime-style controls | Window material in a Rust file manager |
| Rendering | One shared WebGL2 context, copied into a canvas per component | Not checked | One canvas over the page | Direct3D 11 pixel shader over a live screen capture |
| Behaviour layer | UI SDK (beta) | Not checked | Own custom elements | n/a |
| Install | shadcn registry by URL | shadcn registry, MCP | shadcn, one file each | Rust crate, Windows only |
| Business model | Free, sponsors | Free + Pro, $249 once | Free | Free |
| Licence | MIT | Own terms, not read | MIT | MIT |

What to take from each:

- **Liquid Glass UI: the structure.** One typed content file produces the docs, `llms.txt`, Markdown pages
  and the registry. A demo's source file *is* the code shown on the page. Each component has one job and a
  "Use it for / Not for" block. The site chrome is plain, so glass appears only in previews.
- **Arc UI: the docs depth.** Keyboard, Accessibility, Motion, Performance and Notes for AI on each page,
  and a full-screen and phone preview.
- **Sakuga VFX: the gallery.** One page with every component live, plus "Copy install" and "Copy a prompt
  for your agent" on each card.
- **HyperGlass: the material** (section 3).

## 3. The material

Values read from the HyperGlass source, `crates/rf-glass`:

| Setting | Dark | Light |
|---|---|---|
| Frost (blur) | 10.35 px | 10.35 px |
| Tint | 10% near-black, backdrop dimmed to 80% | 70% white |
| Saturation | 2.25x | 2.25x |
| Refraction index | 1.5 | 1.5 |
| Rim width | 42% of the short side, 44 px at most | same |
| Rim width, shapes under 160 px | one third of the short side at most | same |
| Frost left at the very edge | 12%, so the bend stays visible | same |
| Light | from the top left | same |

- **Four user knobs, 0 to 100:** `frost`, `tint`, `refraction`, `saturation`. These become our public API.
- **Lens:** a clearer piece (4 px frost) inside the pane that marks the selection.
- **Lens motion:** each edge has its own spring. The leading edge is stiffer (22 rad/s against 15, damping
  0.82), so the lens stretches like a drop as it travels.

The optical model comes from `tomacco/amazing-glass` (MIT). We can port the shader if we keep both copyright
notices.

## 4. The hard part: a web page cannot read the pixels behind an element

HyperGlass captures the screen. A web page cannot, so every web glass library picks a workaround:

| Approach | Bends | Works in | Verdict |
|---|---|---|---|
| **Scene:** we own the backdrop (image, video, canvas, gradient) and draw it in WebGL2 | That backdrop | Every browser with WebGL2 | **Main path** |
| **SVG filter** in `backdrop-filter` | Any live page content | Chromium only | Later, as an enhancement |
| **CSS** blur, tint and rim line | Nothing | Everywhere | **Always the fallback** |
| **DOM snapshot** (Liquid Glass UI): repaint the page into a canvas | An approximation of the page | Every browser with WebGL2 | Skip: about 1,200 lines, with known gaps |
| **HTML-in-Canvas** | Real page content placed inside the canvas | Chrome only | Watch |

The scene approach suits this look, because HyperGlass is mostly panes over a wallpaper.

**Known limit.** In the main path, a popover above page text shows the wallpaper through it, not the text.
That reads well but is not physically true. The SVG path can correct it in Chromium.

**HTML-in-Canvas status is unclear.** News coverage says it is on by default from Chrome 157. The Chrome
team post I could open still calls it an origin trial through Chrome 160.

## 5. Stack

| Part | Choice | Why |
|---|---|---|
| Framework | React 19, TypeScript | Same audience as the references |
| Styling | Plain CSS and CSS variables | Works with or without Tailwind |
| Behaviour | Native elements and our own keyboard handling, with no dependency | Stable (1.10) and MIT. UI SDK is still a 0.1 beta |
| Glass engine | Our own WebGL2, no dependencies | Porting one shader does not need three.js |
| Docs site | TanStack Start on Vite, prerendered | Same as Liquid Glass UI, output is static |
| Distribution | shadcn registry, read straight from GitHub | Users own the code, and it needs no server and no npm name |
| Hosting | A Cloudflare Worker that serves static files, at neoteric-ui.haikalakif.com | Simple for a prerendered site. `pnpm run deploy` builds and publishes it |
| Type | Geologica, and JetBrains Mono for code | One family for the site and the word on the silk |
| Scrolling | Lenis, in the docs only | Off with reduced motion |

## 6. Repository structure

```text
neoteric-ui/
├─ registry.json                    # what the shadcn CLI installs
├─ src/
│  ├─ components/neoteric/          # the product: copied into users' projects
│  │  ├─ engine/                    # shaders, renderer, springs, contrast, and the third-party notices
│  │  ├─ glass-scene.tsx            # a still backdrop: picture, gradient, canvas
│  │  ├─ glass-stage.tsx            # a living backdrop, painted by a shader
│  │  ├─ glass-pane.tsx             # base surface with its gliding lens, used by everything below
│  │  ├─ glass-dock.tsx, glass-command.tsx, glass-window.tsx, glass-dialog.tsx, glass-menu.tsx, glass-tabs.tsx,
│  │  │  glass-toast.tsx, glass-button.tsx, glass-slider.tsx, glass-switch.tsx, glass-input.tsx,
│  │  │  and one file for each other component
│  │  └─ glass.css
│  ├─ home/                         # the landing page: silk, disc, light, sound
│  ├─ lab/                          # the glass lab
│  ├─ docs/
│  │  ├─ content.ts                 # single source of truth for the docs
│  │  └─ demos/                     # live examples; the file is the code shown
│  ├─ site/                         # docs page, theme switch and preview styles
│  └─ routes/
├─ scripts/build-ai-files.ts        # content -> llms.txt, sitemap and Markdown copies
├─ skills/neoteric-ui/              # the skill for coding agents
└─ LICENSE
```

The engine is installed once, with `glass-pane`. The other items depend on it, so they stay small.

## 7. Website structure

```text
/                  Landing: a room of living silk, one light and a glass disc to throw (built)
/gallery           All components live on one fixed backdrop, by kind, with a box to find one and copy install (built)
/docs              Introduction
/docs/installation
/docs/material     The four knobs, dark and light, readable text on glass
/docs/scenes       Image, video, canvas and gradient backdrops
/docs/ai           llms.txt and the agent skill
/docs/<component>
/lab               Live tuner that exports settings (built)
/changelog
```

**Component page, in order:** title and one-line purpose, copy page / Markdown / source, preview and code
tabs, use it for / not for, installation, usage, examples, API reference, keyboard, accessibility, fallback.

**Layout:** three columns (navigation, content, on this page), as in Liquid Glass UI. The site needs its own
visual identity, not a copy of theirs.

## 8. Components

| Release | Components |
|---|---|
| **0.1 Foundation** (built) | Scene, Stage, Pane, Lens, Dock, Command palette, Window |
| **0.2 Controls** (built) | Button, Tabs, Menu, Dialog, Toast, Slider, Switch |
| **0.3 Forms and desktop** (built) | Input, Select, Popover, Tooltip, Sidebar |
| **0.4 Showpieces and the rest of the forms** (built) | Player, Controls, Notifications, Switcher; Drawer, Accordion, Breadcrumbs, Pagination, Textarea, Combobox, Checkbox, Radio, Segmented, Stepper, Calendar, Alert, Progress, Badge |
| **0.5 The hard ones** (built) | Hold, Reel, Date Reel, Kanban |

The components come in five kinds: Surfaces, Navigation, Forms, Feedback and Showpieces. `KINDS` in
`src/docs/content.ts` names them, and the sidebar, the gallery, llms.txt and the registry follow it.

**Ideas for later**, the hardest and most worth it first:

| Component | What it is | What is hard |
|---|---|---|
| Loupe | A round lens to drag over a picture, which really magnifies it | A second way of drawing in the engine |
| Slide to confirm | A knob of glass to push to the end of its track | The glass stretching with the knob |
| Card deck | Cards to flick away, with the next one behind | Throwing by speed, and an undo |
| Sortable list | Rows to reorder. It can share the dragging of Kanban | Long lists that scroll |
| Dial | A knob to turn, for volume or a timer | Turning by hand past the top |
| Compare | Two pictures and a glass handle between them | Clear glass over a moving edge |
| Colour picker | An area, a hue line and a field | Colours that screens cannot show |
| Timeline | A day of events to drag and stretch | Events that overlap |
| Code input, Range slider, Resizable split, File drop, Tree, Data table | Everyday parts that are still missing | Less, but each needs its keys and names |

## 9. Build order

1. **Prove the glass.** One page with a wallpaper, one draggable pane and the four sliders.
   *Done when* it looks right beside a HyperGlass screenshot and runs smoothly in Chrome, Safari and Firefox.
   If this fails, the plan changes before any docs exist.
   *Result, 28 Dec 2026:* it matches the HyperGlass screenshot closely. Dragging a pane runs at 60 fps in headless
   Chromium, WebKit and Firefox on an M5 Mac. Not yet tried: real phones, a video backdrop, many panes at once.
   - Firefox stalls when a WebGL canvas is copied with `drawImage`. The renderer times its copies and reads the
     pixels directly where they are slow. It halves the resolution during motion if frames are still late.
   - Dark glass over bright, colourful pictures needs a dark layer for readable text, which turns yellows brown.
     Whether to lower the default saturation there is an open design question.
   *The landing page, 28 Dec 2026:* `GlassStage` draws a moving backdrop and all its glass in one canvas, with no
   copying: 60 fps at 1440x900 @2x in the same three engines (Firefox at 75% resolution). Panes on a stage must
   not overlap, because the lower one's text would show through; the landing page is laid out so they never do.
2. **Engine and base parts.** Shared renderer, Scene, Pane, Lens, CSS fallback.
   *Done when* 20 panes run on one page and nothing is drawn while nothing moves.
3. **0.1 components.** *Done when* each works by keyboard alone, with reduced motion, and without WebGL2.
4. **Site and registry.** *Done when* a fresh React project can install and run each component with one command.
   *Result, 28 Dec 2026:* installed with one command into fresh Next.js and Vite projects; both build and draw real glass.
   The site is hosted, with a gallery page.
5. **Next:** try it on real phones, and collect what people ask for.

## 10. Risks

| Risk | Response |
|---|---|
| Text is hard to read on clear glass | Measure the colours behind the pane and add just enough dark or light to keep 4.5:1 (built) |
| Slow on phones | Limit resolution, skip off-screen panes, stop drawing at rest, test on real devices |
| Looks like another Liquid Glass clone | Lead with surfaces and the dark, clear HyperGlass look |
| Shader port differs from the original | WebGL2 has no `ddx_fine`; work out that value directly in the shader |
| Name conflict | See section 11 |

## 11. Name

- **HyperGlass** is rustyfiles' name for its material. It is also an established network tool
  (`hyperglass-community/hyperglass`). Better as a credit ("inspired by HyperGlass") than as our brand.
- **Neoteric UI** works as the brand. The npm name `neoteric-ui` is taken by a package last changed in 2023,
  which does not block a shadcn registry.
- `neoteric-ui.com` and `neoteric-ui.dev` returned no DNS records. Confirm with a registrar.

## Sources

- Liquid Glass UI: https://liquidglass.onemorethink.dev and https://github.com/bilalgursen/liquid-glass
- Arc UI: https://uiarc.dev
- Sakuga VFX: https://sakuga-vfx.vercel.app/gallery/ and https://github.com/finktheartist/sakuga-vfx
- HyperGlass: https://github.com/gelenmedya/rustyfiles (`crates/rf-glass`)
- Optical model: https://github.com/tomacco/amazing-glass
- SVG filter support: https://lookbk.dev/effects/liquid-glass-css and https://qodesign.dev/blog/liquid-glass-react-tailwind-browser-support
- HTML-in-Canvas: https://github.com/WICG/html-in-canvas, https://developer.chrome.com/blog/html-in-canvas-ot-changes
  and https://windowsforum.com/news/chrome-157-enables-html-in-canvas-edge-support-accessibility-and-developer-caveats.452585/
