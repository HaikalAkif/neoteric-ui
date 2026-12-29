import { readdirSync } from 'node:fs'

import AxeBuilder from '@axe-core/playwright'

import { expect, test } from './test'

// Each component on its own: it loads, its glass is drawn, it fits a phone, and assistive technology can use it.

const demos = readdirSync('src/docs/demos').map((file) => file.replace('.tsx', ''))

for (const name of demos)
  test(name, async ({ page }) => {
    await page.goto(`/preview/${name}`)
    await expect(page.locator('.preview > :not(.glass-scene-canvas)').first()).toBeVisible()
    await expect
      .poll(() =>
        page.locator('.glass-pane-canvas').evaluateAll((all) =>
          (all as HTMLCanvasElement[]).some((c) => c.width > 0 && c.getContext('2d')!.getImageData(c.width >> 1, c.height >> 1, 1, 1).data[3] > 0),
        ),
      )
      .toBe(true)

    // Contrast is left out: axe does not see what is drawn on a canvas. The glass measures it itself.
    const without = ['color-contrast', 'page-has-heading-one', 'landmark-one-main', 'region']
    // It takes the hidden letters of the picture for part of the text.
    if (name === 'glass-user-menu') without.push('label-content-name-mismatch')
    const { violations } = await new AxeBuilder({ page }).disableRules(without).analyze()
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 160)).join(' | ')}`)).toEqual([])

    await page.setViewportSize({ width: 343, height: 700 })
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  })
