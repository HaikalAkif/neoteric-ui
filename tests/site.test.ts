import type { Page } from '@playwright/test'

import { expect, test } from './test'

const open = async (page: Page, name: string) => {
  await page.goto(`/docs/${name}`)
  await shows(page, name)
}
const inside = (page: Page) => page.frameLocator('.demo iframe')
const place = (page: Page) => page.evaluate(() => document.querySelector<HTMLIFrameElement>('.demo iframe')!.contentWindow!.location.pathname)
const shows = async (page: Page, name: string) => {
  await expect.poll(() => place(page)).toMatch(new RegExp(`/preview/${name}/?$`))
  await expect(inside(page).locator('.preview > :not(.glass-scene-canvas)').first()).toBeVisible()
}
const pick = (page: Page, name: string) => page.locator(`aside a[href="/docs/${name}"]`).click()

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
  await expect(page.locator('[data-demo=glass-player]')).toContainText('It did not load')
  await expect(page.locator('[data-demo=glass-dock] .glass-dock')).toBeVisible()
  errors.length = 0
})

test('the theme reaches the preview', async ({ page }) => {
  await open(page, 'glass-player')
  const theme = () => inside(page).locator('.glass-pane').first().getAttribute('data-glass')
  const was = await theme()
  await page.getByRole('button', { name: 'Switch between light and dark' }).click()
  await expect.poll(theme).not.toBe(was)
})

for (const width of [320, 375, 768, 1440])
  test(`nothing sticks out at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    for (const path of ['/', '/docs/glass-dock', '/docs/glass-table', '/changelog', '/gallery', '/lab']) {
      await page.goto(path)
      await page.waitForLoadState('load')
      if (path === '/docs/glass-dock') {
        await page.getByRole('button', { name: 'Tune the glass' }).click()
        await expect(page.locator('.demo-knobs')).toBeVisible()
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0)
      if (path === '/docs/glass-dock') expect(await page.locator('.demo-tune, .demo-foot .demo-glass').evaluateAll((all) => all.filter((e) => e.scrollWidth > e.clientWidth).length)).toBe(0)
    }
  })
