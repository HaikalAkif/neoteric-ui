import AxeBuilder from '@axe-core/playwright'

import { expect, test } from './test'

// The first pages of the docs. The pages of the components are in components.test.ts and site.test.ts.

const START = ['/docs', '/docs/scenes', '/docs/material', '/docs/ai', '/docs/mcp']

for (const path of START)
  test(`${path} can be used by everyone and fits a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 343, height: 700 })
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    for (const stage of await page.locator('.show-stage').all()) {
      await stage.scrollIntoViewIfNeeded()
      await expect(stage.locator('.glass-pane')).toBeVisible()
      // Some browsers have no WebGL2, such as Firefox on GitHub's machines. A stage then needs a background of its own.
      const backdrop = async () => (await stage.locator('.glass-scene-canvas').count()) > 0 || (await stage.locator('.glass-scene').evaluate((e) => getComputedStyle(e).backgroundImage)) !== 'none'
      await expect.poll(backdrop).toBe(true)
    }
    const { violations } = await new AxeBuilder({ page }).include('main').exclude('.show-stage').analyze()
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 160)).join(' | ')}`)).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  })

test('without WebGL2 the examples still have a backdrop and glass', async ({ page }) => {
  await page.addInitScript(() => {
    const real = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      return kind === 'webgl2' ? null : (real as (...all: unknown[]) => unknown).call(this, kind, ...rest)
    } as typeof real
  })
  await page.goto('/docs/scenes')
  const [picture, stage] = [page.locator('.show-stage').nth(0), page.locator('.show-stage').nth(1)]
  await expect(picture.locator('.glass-scene-canvas')).toBeVisible()
  await expect(stage.locator('.glass-pane')).toBeVisible()
  await expect(stage.locator('.glass-scene-canvas')).toHaveCount(0)
  await expect(stage.locator('.glass-scene')).toHaveCSS('background-image', /linear-gradient/)
})

test('the knobs change the glass that they are on', async ({ page }) => {
  await page.goto('/docs/material')
  const stage = page.locator('.show-stage')
  const frost = stage.getByRole('slider', { name: 'Frost' })
  await frost.focus()
  await page.keyboard.press('Home')
  await expect(frost).toHaveValue('0')
  const look = () => stage.screenshot({ animations: 'disabled' })
  await page.waitForTimeout(400)
  const clear = await look()
  await page.keyboard.press('End')
  await expect(frost).toHaveValue('100')
  await expect.poll(async () => (await look()).equals(clear)).toBe(false)
})

test('the MCP page shows one assistant at a time and copies its text', async ({ page, browserName }) => {
  await page.goto('/docs/mcp')
  const choice = page.getByRole('group', { name: 'Assistant' })
  await expect(page.locator('main pre:visible')).toHaveCount(1)
  await expect(page.locator('main pre:visible')).toContainText('claude mcp add --transport http neoteric-ui https://neoteric-ui.haikalakif.com/mcp')
  await choice.getByRole('button', { name: 'VS Code' }).click()
  await expect(choice.getByRole('button', { name: 'VS Code' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('main pre:visible')).toHaveCount(1)
  expect(JSON.parse(await page.locator('main pre:visible').innerText()).mcpServers['neoteric-ui']).toEqual({ type: 'http', url: 'https://neoteric-ui.haikalakif.com/mcp' })
  if (browserName !== 'chromium') return
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  await choice.getByRole('button', { name: 'Copy the code' }).click()
  expect(JSON.parse(await page.evaluate(() => navigator.clipboard.readText()))).toHaveProperty('mcpServers')
})
