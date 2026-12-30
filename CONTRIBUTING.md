# Contributing

Thank you for wanting to help. Fixes, new components, better docs and reports of what looks wrong on your device are all welcome.

For anything larger than a fix, open an issue first, so that nobody builds something twice.

## Start

You need Node 24 or newer and [pnpm](https://pnpm.io).

```sh
git clone https://github.com/HaikalAkif/neoteric-ui
cd neoteric-ui
pnpm install
pnpm dev
```

## Where things are

| Folder | What it holds |
|---|---|
| `src/components/neoteric` | The components. This is what people install. |
| `src/components/neoteric/engine` | The glass: shaders, springs and contrast. |
| `src/docs/content.ts` | Everything the docs say, the changelog too. |
| `src/docs/demos` | One example for each component. It is the live preview and the code in the docs. |
| `registry.json` | What the shadcn command installs. |
| `src/site`, `src/home`, `src/lab` | The website itself. |
| `tests` | The tests. |

## Add a component

1. Write `src/components/neoteric/glass-thing.tsx`, and its styles at the end of `glass.css`.
2. Write an example in `src/docs/demos/glass-thing.tsx`.
3. Add a page in `src/docs/content.ts`, a name in `src/docs/known.ts`, and a line in the changelog.
4. Add it to `registry.json`, with every file and component that it imports.
5. Run `pnpm build`. It writes the lists in `README.md` and in the skill, and you commit what it changes.

A component should:

- depend on React and nothing else;
- build on `GlassPane`, and leave the drawing to it;
- work from the keyboard alone, and have a name that a screen reader can say;
- respect the reduced motion setting;
- draw nothing while nothing moves;
- fit a screen 320 pixels wide, with targets of 44 pixels for fingers;
- look right on dark and on light glass, and as plain CSS where there is no WebGL2.

## Check it

```sh
pnpm build
npx playwright install   # once
pnpm test
```

The tests open every component, look for errors and accessibility problems, and try the important ones by keyboard in Chromium, Firefox and WebKit. The same tests run on every pull request, after `pnpm check`, which looks at the types and the code. If your component does something new, add a test to `tests/behaviour.test.ts`.

To run one test: `pnpm exec playwright test behaviour --project chromium -g menu`.

## Pull requests

Keep one thing to a pull request. Add a picture or a short recording when something looks different.

Your work is published under the [MIT licence](LICENSE). If you bring code from another project, say where it comes from and add its notice.
