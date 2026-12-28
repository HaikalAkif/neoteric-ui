# Neoteric UI

Glass surfaces for React: windows, docks and command palettes that bend what is behind them.

> In development. The first components work, but names and props can still change.

- **Real refraction.** WebGL2 bends the backdrop at the rim and frosts it in the middle. Without WebGL2 you get plain CSS glass.
- **Readable text.** Each pane measures the colours behind it and adds just enough dark or light, aiming above 4.5:1.
- **Quiet at rest.** Nothing is drawn while nothing moves.
- **Keyboard and reduced motion** are supported in every component.
- **No dependencies** beyond React.

## Install

In a project that uses shadcn:

```sh
npx shadcn@latest add HaikalAkif/neoteric-ui/glass-dock
```

The items are `glass-pane`, `glass-dock`, `glass-command` and `glass-window`.

In any other React project, copy all of them. They do not need Tailwind:

```sh
npx degit HaikalAkif/neoteric-ui/src/components/neoteric src/components/neoteric
```

## Use it

```tsx
import { GlassScene } from '@/components/neoteric/glass-scene'
import { GlassPane } from '@/components/neoteric/glass-pane'

const paint = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
  const sky = ctx.createLinearGradient(0, 0, width, height)
  sky.addColorStop(0, '#0b1d2a')
  sky.addColorStop(1, '#d8643a')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, width, height)
}

export function Example() {
  return (
    <GlassScene paint={paint} style={{ padding: 48 }}>
      <GlassPane style={{ padding: 24 }}>Hello from behind the glass</GlassPane>
    </GlassScene>
  )
}
```

A web page cannot read the pixels behind an element, so the glass bends a backdrop that the scene owns, not other page content.

## Run the site

```sh
pnpm install
pnpm dev
```

Vite prints the address. `/` is the landing page, `/docs` the docs, and `/lab` the glass lab, where you can try your own image.
`pnpm build` writes a static site to `dist/client`.

## Contributing

Issues and pull requests are welcome. The docs, their Markdown copies and `llms.txt` all come from
[src/docs/content.ts](src/docs/content.ts), and each demo in [src/docs/demos](src/docs/demos) is also the code the docs show. [PLAN.md](PLAN.md) has the roadmap and the reasons behind the main decisions.
Run `pnpm build` before you open a pull request: it checks the types and builds the site.

## Credits and licence

The material is ported from HyperGlass in [rustyfiles](https://github.com/gelenmedya/rustyfiles), which builds on
[amazing-glass](https://github.com/tomacco/amazing-glass). Their notices are in [THIRD-PARTY-NOTICES.md](src/components/neoteric/engine/THIRD-PARTY-NOTICES.md).

[MIT](LICENSE) © HaikalAkif
