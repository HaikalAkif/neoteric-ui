import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'

import { expect, test } from './test'

const open = async (page: Page, name: string) => {
  await page.goto(`/docs/${name}`)
  await shows(page, name)
}
const inside = (page: Page) => page.frameLocator('.demo iframe')
const place = (page: Page) => page.evaluate(() => document.querySelector<HTMLIFrameElement>('.demo iframe')!.contentWindow!.location.pathname)
const shows = async (page: Page, name: string) => {
  // The machines of GitHub need long to load a frame.
  await expect.poll(() => place(page), { timeout: 15_000 }).toMatch(new RegExp(`/preview/${name}/?$`))
  await expect(inside(page).locator('.preview > :not(.glass-scene-canvas)').first()).toBeVisible()
}
const pick = async (page: Page, name: string) => {
  const group = page.locator('aside .group', { has: page.locator(`a[href="/docs/${name}"]`) })
  if ((await group.getAttribute('data-open')) === null) await group.getByRole('button').click()
  // While a group unfolds, its links are on the move.
  await expect.poll(() => page.locator('aside').evaluate((e) => e.getAnimations({ subtree: true }).filter((a) => (a as CSSTransition).transitionProperty === 'grid-template-rows').length)).toBe(0)
  await group.locator(`a[href="/docs/${name}"]`).click()
}

test('the preview changes without a new page', async ({ page }) => {
  await open(page, 'glass-dock')
  await page.evaluate(() => Object.assign(document.querySelector<HTMLIFrameElement>('.demo iframe')!.contentWindow!, { same: true }))
  await pick(page, 'glass-switch')
  await shows(page, 'glass-switch')
  await expect(inside(page).getByRole('switch')).toHaveCount(2)
  expect(await page.evaluate(() => (document.querySelector<HTMLIFrameElement>('.demo iframe')!.contentWindow as unknown as { same?: boolean }).same)).toBe(true)
  await page.goBack()
  await shows(page, 'glass-dock')
  await page.reload()
  await shows(page, 'glass-dock')
})

test('the last of several quick choices wins', async ({ page }) => {
  await open(page, 'glass-dock')
  for (const name of ['glass-slider', 'glass-stack', 'glass-window', 'glass-calendar']) await pick(page, name)
  await shows(page, 'glass-calendar')
  await expect(inside(page).locator('.glass-calendar')).toBeVisible()
})

test('tuned glass reaches the preview, the next component and the code', async ({ page }) => {
  await open(page, 'glass-dock')
  const corner = () => inside(page).locator('.glass-pane').first().evaluate((e) => getComputedStyle(e).borderTopLeftRadius)
  const code = page.locator('.demo .code code')
  await page.getByRole('button', { name: 'Tune the glass' }).click()
  await expect(code).toContainText('<DockDemo />')
  await expect(code).not.toContainText('look=')

  await page.locator('.demo-glasses').getByText('Square').click()
  await expect.poll(corner).toBe('0px')
  await expect(code).toContainText('corners={0}')
  await page.getByRole('slider', { name: 'Corners' }).fill('100')
  await expect.poll(corner).toBe('24px')
  await page.getByRole('slider', { name: 'Frost' }).fill('7')
  await expect(code).toContainText('look={{ frost: 7,')

  await page.getByRole('slider', { name: 'Corners' }).fill('50')
  await pick(page, 'glass-player')
  await shows(page, 'glass-player')
  await expect.poll(corner).toBe('14px')
  await expect(code).toContainText('<PlayerDemo />')
  await page.reload()
  await shows(page, 'glass-player')
  await expect.poll(corner).toBe('14px')

  await page.getByRole('button', { name: 'Tune the glass' }).click()
  await page.locator('.demo-glasses').getByText('Standard').click()
  await expect.poll(corner).toBe('28px')
  expect(await page.evaluate(() => localStorage.getItem('glass'))).toBeNull()
})

test('a damaged saved glass does no harm', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('glass', '{"frost":"x","tint":9e9,"corners":null}'))
  await open(page, 'glass-player')
  await expect(inside(page).locator('.glass-pane').first()).toHaveCSS('border-top-left-radius', '28px')
})

test('a component that does not arrive says so', async ({ page, errors }) => {
  await page.route(/assets\/glass-player-.*\.js/, (route) => route.abort())
  await page.goto('/preview/glass-player')
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible()
  await page.unroute(/assets\/glass-player-.*\.js/)
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.locator('.glass-player')).toBeVisible()
  // The browser itself reports the file.
  errors.length = 0
})

test('the gallery does without a component that does not arrive', async ({ page, errors }) => {
  await page.route(/assets\/glass-player-.*\.js/, (route) => route.abort())
  await page.goto('/gallery')
  await page.locator('[data-demo=glass-player]').scrollIntoViewIfNeeded()
  await expect(page.locator('[data-demo=glass-player]')).toContainText('It did not load')
  await page.locator('[data-demo=glass-dock]').scrollIntoViewIfNeeded()
  await expect(page.locator('[data-demo=glass-dock] .glass-dock')).toBeVisible()
  errors.length = 0
})

test('the gallery finds, jumps to a kind and opens a page', async ({ page }) => {
  // It passes a hundred live components.
  test.slow()
  await page.goto('/gallery')
  const kinds = page.getByRole('navigation', { name: 'Kinds' })
  await expect(page.locator('.wall-backdrops')).toBeVisible()
  await kinds.getByRole('link', { name: 'Showpieces' }).click()
  await expect(kinds.locator('[aria-current]')).toContainText('Showpieces', { timeout: 15_000 })
  await expect(page.getByRole('heading', { name: 'Showpieces' })).toBeInViewport({ timeout: 15_000 })

  // From far down the page, what is found is in sight.
  const find = page.getByRole('searchbox', { name: 'Find a component' })
  await find.fill('trello')
  await expect(page.locator('.card')).toHaveCount(1)
  await expect(page.locator('[data-demo=glass-kanban] .card-stage')).toBeInViewport()
  await find.fill('nothing like this')
  await expect(page.getByRole('heading', { name: 'No component has that in it' })).toBeInViewport()
  await kinds.getByRole('link', { name: 'Navigation' }).click()
  await expect(find).toHaveValue('')
  await page.locator('[data-demo=glass-dock]').getByRole('link', { name: 'Glass Dock' }).click()
  await expect(page).toHaveURL(/\/docs\/glass-dock$/)
  await expect(page.locator('.demo iframe')).toBeVisible()
  await shows(page, 'glass-dock')
  expect(await page.evaluate(() => scrollY)).toBe(0)
})

test('“Explore” opens with a pointer, a finger and the keyboard', async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/docs/glass-dock')
    await expect(page.locator('.demo iframe')).toBeVisible()
    const button = page.getByRole('banner').getByRole('button', { name: 'Explore' })
    const links = page.locator('#explore a')
    await expect(links.first()).toBeHidden()

    await button.focus()
    await page.keyboard.press('Enter')
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    for (const name of ['Gallery', 'Showcase', 'Lab']) await expect(links.filter({ hasText: name })).toBeInViewport({ ratio: 1 })
    await links.first().focus()
    await page.keyboard.press('Escape')
    await expect(links.first()).toBeHidden()
    await expect(button).toBeFocused()

    // A mouse opens it on the way to the press, which must not close it again.
    await button.hover()
    await expect(links.first()).toBeVisible()
    await button.click()
    await expect(links.first()).toBeVisible()
    await links.first().click()
    await expect(page).toHaveURL(/\/gallery$/)
    await page.mouse.move(5, 700)
    await expect(links.first()).toBeHidden()
  }
})

test('the breadcrumbs of a page lead to its kind in the gallery', async ({ page }) => {
  await page.goto('/docs/glass-dock')
  const crumbs = page.getByRole('navigation', { name: 'Breadcrumbs' })
  await expect(crumbs.locator('[aria-current=page]')).toHaveText('Glass Dock')
  await expect(crumbs.getByRole('link', { name: 'Docs' })).toHaveAttribute('href', '/docs')
  await crumbs.getByRole('link', { name: 'Navigation' }).click()
  await expect(page).toHaveURL(/\/gallery#/)
  await expect(page.getByRole('heading', { name: 'Navigation' })).toBeInViewport({ timeout: 15_000 })
  // It stays there while the cards around it start.
  await page.waitForTimeout(1500)
  expect(Math.abs(await page.locator('#navigation').evaluate((e) => e.getBoundingClientRect().top - 26))).toBeLessThan(20)
})

test('the wall of the gallery drifts, works and leads to the docs', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/gallery')
  await expect(page.locator('.live-piece[data-piece=controls] .glass-pane').first()).toBeVisible()
  const at = () => page.locator('.live-band').evaluateAll((all) => all.map((e) => e.scrollLeft))
  const was = await at()
  await page.evaluate(() => scrollTo({ top: 300, behavior: 'instant' }))
  await expect.poll(async () => (await at())[0] - was[0]).toBeGreaterThan(50)
  await expect.poll(async () => was[1] - (await at())[1]).toBeGreaterThan(50)

  const wifi = page.locator('[data-piece=controls]').getByRole('switch').first()
  const on = await wifi.getAttribute('aria-checked')
  await wifi.click()
  await expect(wifi).not.toHaveAttribute('aria-checked', on!)
  await page.locator('[data-piece=controls] .live-name').click()
  await expect(page).toHaveURL(/\/docs\/glass-controls$/)
  await expect(page.locator('.demo iframe')).toBeVisible()
  await shows(page, 'glass-controls')
})

test('a card of the gallery rests far from the screen and comes back as it was', async ({ page }) => {
  await page.goto('/gallery')
  const card = page.locator('.card[data-demo=glass-switch]')
  const stage = card.locator('.card-stage')
  await card.scrollIntoViewIfNeeded()
  const wifi = card.getByRole('switch').first()
  const was = await wifi.isChecked()
  await wifi.click()
  await expect(wifi).toBeChecked({ checked: !was })
  await wifi.blur()
  const { height } = (await stage.boundingBox())!
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  await expect(stage).toHaveAttribute('data-away')
  // Nothing below it may move.
  expect((await stage.boundingBox())!.height).toBeCloseTo(height, 0)
  await card.scrollIntoViewIfNeeded()
  await expect(stage).not.toHaveAttribute('data-away')
  await expect(wifi).toBeInViewport()
  await expect(wifi).toBeChecked({ checked: !was })
})

test('the groups of the sidebar open and close', async ({ page }) => {
  await page.goto('/docs/glass-dock')
  const group = page.locator('aside .group', { hasText: 'Feedback' })
  const link = group.locator('a').first()
  await expect(page.locator('aside [aria-current=page]')).toHaveText(/^Dock/)
  await expect(link).not.toBeInViewport()
  await group.getByRole('button').click()
  await expect(group.getByRole('button')).toHaveAttribute('aria-expanded', 'true')
  await link.focus()
  await expect(link).toBeFocused()
  await group.getByRole('button').click()
  await expect(link).not.toBeFocused()
})

test('“On this page” says what is on the screen', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/docs/glass-dock')
  const rail = page.locator('.on-page')
  const now = rail.locator('[aria-current]')
  await expect(now).toHaveText('Preview')
  const all = await rail.locator('li a').allTextContents()
  expect(all.slice(0, 3)).toEqual(['Preview', 'Install', 'Use it for'])
  const end = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
  let last = 0
  for (let step = 0; step <= 8; step++) {
    await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), (end * step) / 8)
    // Marked are the sections with something in sight, and the one being read is one of them.
    await expect
      .poll(() =>
        page.evaluate(() => {
          const links = [...document.querySelectorAll<HTMLAnchorElement>('.on-page li a')]
          const tops = links.map((a) => document.getElementById(a.hash.slice(1))!.getBoundingClientRect().top)
          return links.every((a, i) => {
            const [from, to] = [Math.max(80, tops[i]), Math.min(innerHeight, tops[i + 1] ?? document.getElementById('content')!.getBoundingClientRect().bottom)]
            const marked = a.dataset.seen === ''
            return marked ? to > from : to - from < 120
          })
        }),
      )
      .toBe(true)
    const at = all.indexOf((await now.textContent())!)
    expect(at).toBeGreaterThanOrEqual(last)
    last = at
  }
  expect(last).toBe(all.length - 1)
  await rail.getByRole('link', { name: 'Props' }).click()
  await expect(now).toHaveText('Props')
  await expect(page.locator('#props')).toBeInViewport()
})

for (const theme of ['light', 'dark'] as const)
  test(`the pages can be read by everyone, ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
    for (const path of ['/gallery', '/docs/glass-dock']) {
      await page.goto(path)
      await page.waitForLoadState('load')
      await expect(page.locator(path === '/gallery' ? '.wall-backdrops' : '.demo-foot .backdrops')).toBeVisible()
      // The live components have checks of their own.
      const { violations } = await new AxeBuilder({ page }).exclude('.card-stage').exclude('.live-part').exclude('.demo-stage').exclude('.own').analyze()
      expect(violations.map((v) => `${path} ${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([])
    }
  })

test('the theme reaches the preview', async ({ page }) => {
  await open(page, 'glass-player')
  const theme = () => inside(page).locator('.glass-pane').first().getAttribute('data-glass')
  const was = await theme()
  await page.getByRole('button', { name: 'Switch between light and dark' }).click()
  await expect.poll(theme).not.toBe(was)
})

test('the theme switch leaves nothing behind, also when it is pressed again too soon', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/docs')
  const root = page.locator('html')
  const button = page.getByRole('button', { name: 'Switch between light and dark' })
  const over = async (theme: string) => {
    await expect(root).toHaveAttribute('data-theme', theme)
    await expect(root).not.toHaveAttribute('data-light')
    await expect(page.locator('.low-sun')).toHaveCount(0)
  }
  await button.click()
  await over('light')
  await button.click()
  await over('dark')
  // From the page itself: the pointer cannot press what a transition covers.
  await button.evaluate((e: HTMLElement) => {
    e.click()
    setTimeout(() => e.click(), 250)
  })
  await page.waitForTimeout(400)
  await over('dark')

  // Without a movement for people who ask for less.
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
  await button.click()
  await expect(root).toHaveAttribute('data-theme', 'light')
  await expect(root).not.toHaveAttribute('data-light')
})

test('the theme switch never uncovers an empty page', async ({ page }) => {
  await page.goto('/docs')
  // Firefox draws the page empty behind the pictures of a transition, so something solid has to lie between them.
  const seen = await page.getByRole('button', { name: 'Switch between light and dark' }).evaluate(async (button: HTMLElement) => {
    const root = document.documentElement
    const backgrounds = new Set<string>()
    button.click()
    while (root.dataset.light) {
      backgrounds.add(getComputedStyle(root, '::view-transition').backgroundColor)
      await new Promise(requestAnimationFrame)
    }
    return [...backgrounds]
  })
  expect(seen).toContainEqual(expect.stringMatching(/^rgb\(/))
})

for (const width of [320, 375, 768, 1440])
  test(`nothing sticks out at ${width}`, async ({ page }) => {
    // Six pages, one after the other.
    test.slow()
    await page.setViewportSize({ width, height: 800 })
    for (const path of ['/', '/docs/glass-dock', '/docs/glass-table', '/changelog', '/gallery', '/lab']) {
      await page.goto(path)
      // A page that is left while its last parts arrive reports them as errors.
      for (const part of path === '/' || path === '/lab' ? ['.glass-pane'] : path === '/gallery' ? ['.wall-backdrops', '.live-part .glass-pane'] : ['.thread', '.own .glass-pane']) await page.locator(part).first().waitFor({ state: 'attached' })
      if (path === '/gallery') {
        // The cards start when they come near.
        await page.locator('.card').first().scrollIntoViewIfNeeded()
        await page.locator('.card .glass-pane').first().waitFor({ state: 'attached' })
      }
      if (path === '/docs/glass-dock') {
        await page.getByRole('button', { name: 'Tune the glass' }).click()
        await expect(page.locator('.demo-knobs')).toBeVisible()
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0)
      if (path === '/docs/glass-dock') expect(await page.locator('.demo-tune, .demo-foot .demo-glass').evaluateAll((all) => all.filter((e) => e.scrollWidth > e.clientWidth).length)).toBe(0)
    }
  })

test('privacy and terms are linked, and only what should be found is offered to search engines', async ({ page, request }) => {
  await page.goto('/docs')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Get started with Neoteric UI')
  await page.getByRole('contentinfo').getByRole('link', { name: 'Privacy policy' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy policy')
  await page.getByRole('contentinfo').getByRole('link', { name: 'Terms of service' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Terms of service')

  const map = await (await request.get('/sitemap.xml')).text()
  for (const path of ['/', '/docs', '/gallery', '/showcase', '/docs/glass-dock']) {
    expect(map).toContain(`<loc>https://neoteric-ui.haikalakif.com${path}</loc>`)
    expect(await (await request.get(path)).text()).not.toContain('noindex')
  }
  for (const path of ['/privacy', '/terms', '/changelog', '/lab']) {
    expect(map).not.toContain(`${path}</loc>`)
    expect(await (await request.get(path)).text()).toContain('noindex')
  }
})

test('search engines get a whole title, one name for the glass, and words on the landing page', async ({ page, request }) => {
  const map = await (await request.get('/sitemap.xml')).text()
  const paths = [...map.matchAll(/<loc>([^<]+)/g)].map((m) => new URL(m[1]).pathname)
  const titles = new Set<string>()
  await Promise.all(
    [0, 1, 2, 3].map(async (lane) => {
      for (const path of paths.filter((_, i) => i % 4 === lane)) {
        const html = await (await request.get(path)).text()
        const title = html.match(/<title>([^<]*)/)![1].replaceAll('&amp;', '&')
        const about = html.match(/name="description" content="([^"]*)/)![1].replaceAll('&#x27;', "'")
        expect(title.length, `${path}: ${title}`).toBeLessThanOrEqual(62)
        expect(about.length, `${path}: ${about}`).toBeLessThanOrEqual(168)
        expect(html, path).not.toMatch(/liquid glass|for AI agents/i)
        titles.add(title)
      }
    }),
  )
  expect(titles.size).toBe(paths.length)

  // The words that were there before the glass came are still there.
  await page.goto('/')
  await expect(page.locator('.home .glass-pane').first()).toBeAttached()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Neoteric UI: HyperGlass components for React')
  await expect(page.locator('main')).toContainText('components for React, free and open source')
  for (const path of ['/docs', '/gallery', '/showcase']) await expect(page.locator(`main a[href="${path}"]`)).toBeVisible()
})

test('the old address of the installation page leads to the new one', async ({ page }) => {
  await page.goto('/docs/installation')
  expect(new URL(page.url()).pathname).toBe('/docs')
})

test('the mark under the pointer appears where the pointer is', async ({ page }) => {
  await open(page, 'glass-dock')
  const link = page.locator('aside .group[data-open] a:not([aria-current])').nth(4)
  await link.scrollIntoViewIfNeeded()
  const box = (await link.boundingBox())!
  // Every frame in which it can be seen, from before the pointer comes.
  await page.evaluate(() => {
    const slab = document.querySelector('aside .slab:not([data-on])')!
    const seen: number[] = []
    Object.assign(window, { seen })
    const look = () => {
      if (Number(getComputedStyle(slab).opacity) > 0.02) seen.push(slab.getBoundingClientRect().y)
      requestAnimationFrame(look)
    }
    look()
  })
  await page.mouse.move(box.x + 60, box.y + box.height / 2)
  await expect.poll(() => page.evaluate(() => (window as unknown as { seen: number[] }).seen.length)).toBeGreaterThan(5)
  const seen = await page.evaluate(() => (window as unknown as { seen: number[] }).seen)
  for (const y of seen) expect(Math.abs(y - box.y)).toBeLessThan(6)
})

test('glass over a backdrop that changes in every frame is drawn on the screen', async ({ page }) => {
  test.skip(!(await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))), 'This browser cannot draw glass, such as Firefox on the machines of GitHub.')
  await page.addInitScript(() => {
    const seen = { glass: 0, lost: 0 }
    Object.assign(window, { seen })
    const { drawArrays, clientWaitSync, TIMEOUT_EXPIRED } = WebGL2RenderingContext.prototype
    // A busy graphics card: what is asked for comes some frames later.
    let asked = 0
    WebGL2RenderingContext.prototype.clientWaitSync = function (...what) {
      return ++asked % 4 ? TIMEOUT_EXPIRED : clientWaitSync.apply(this, what)
    }
    WebGL2RenderingContext.prototype.drawArrays = function (...what) {
      // Only the program of the glass has a gleam. The others may draw into a texture.
      if (this.getUniformLocation(this.getParameter(this.CURRENT_PROGRAM), 'uGleam')) {
        seen.glass++
        if (this.getParameter(this.FRAMEBUFFER_BINDING)) seen.lost++
      }
      return drawArrays.apply(this, what)
    }
  })
  await page.goto('/preview/glass-dock')
  const seen = () => page.evaluate(() => (window as unknown as { seen: { glass: number; lost: number } }).seen)
  await expect.poll(async () => (await seen()).glass).toBeGreaterThan(0)
  const before = (await seen()).glass
  // Another size in each frame paints the backdrop anew, before its last colours have been read.
  await page.evaluate(async () => {
    const scene = document.querySelector<HTMLElement>('.glass-scene-canvas')!.parentElement!
    for (let i = 0; i < 30; i++) {
      scene.style.width = `${600 + i * 4}px`
      await new Promise(requestAnimationFrame)
    }
  })
  expect((await seen()).glass - before).toBeGreaterThan(20)
  expect((await seen()).lost).toBe(0)
})
