import { readFileSync } from 'node:fs'

import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'

import { SHELL, USES } from '../src/showcase/uses'
import { expect, test } from './test'

const VIEWS = Object.keys(USES) as (keyof typeof USES)[]
const open = async (page: Page, view = 'home') => {
  await page.goto(`/showcase${view === 'home' ? '' : `#${view}`}`)
  // The first visit loads all of the shell, which holds ten components.
  await expect(page.locator(`[data-view=${view}] .sc-page h1`)).toBeVisible({ timeout: 15_000 })
}

test('the showcase uses every component, each on the page that says so', () => {
  const { items } = JSON.parse(readFileSync('registry.json', 'utf8')) as { items: { name: string }[] }
  const used = [...SHELL, ...Object.values(USES).flat()].map((name) => `glass-${name}`)
  expect(new Set(used)).toEqual(new Set(items.map((i) => i.name)))
  for (const [file, names] of [['showcase', SHELL], ...Object.entries(USES)] as [string, string[]][]) {
    const code = readFileSync(`src/showcase/${file}.tsx`, 'utf8')
    expect(names.filter((name) => !code.includes(`components/neoteric/glass-${name}'`)), file).toEqual([])
  }
})

for (const theme of ['light', 'dark'] as const)
  for (const view of VIEWS)
    test(`the ${view} page of the showcase can be read by everyone, ${theme}`, async ({ page, browserName }) => {
      test.skip(browserName !== 'chromium', 'The names, roles and headings are the same in every browser.')
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
      await open(page, view)
      await page.waitForTimeout(700)
      const { violations } = await new AxeBuilder({ page }).analyze()
      const found = violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target}`))
      // It takes the hidden letters of the picture for part of the text.
      expect(found.filter((f) => !/^label-content-name-mismatch: \.glass-(user|button)$/.test(f))).toEqual([])
    })

for (const width of [320, 375, 768, 1440])
  test(`nothing sticks out of the showcase at ${width}`, async ({ page }) => {
    test.slow()
    await page.setViewportSize({ width, height: 800 })
    for (const view of VIEWS) {
      await open(page, view)
      await page.waitForTimeout(500)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), view).toBeLessThanOrEqual(0)
      const dock = (await page.locator('.sc-dock .glass-dock').boundingBox())!
      expect(dock.x, view).toBeGreaterThanOrEqual(0)
      expect(dock.x + dock.width, view).toBeLessThanOrEqual(width)
    }
  })

test('a place is found, booked, signed and paid', async ({ page }) => {
  test.slow()
  await open(page)
  await page.getByRole('button', { name: 'Find a place' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Places to stay')
  await page.getByRole('button', { name: 'Forest' }).click()
  await page.getByRole('button', { name: 'Book Room in the canopy' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Book Room in the canopy')

  const bill = page.getByRole('region', { name: 'What it costs' })
  await expect(bill).toContainText('RM 1,640')
  await page.getByRole('radio', { name: /Speedboat/ }).click()
  await expect(bill).toContainText('Speedboat, there and back')
  const on = page.getByRole('button', { name: 'Go on' })
  await on.click()
  await page.getByRole('textbox', { name: 'Name' }).fill('Aina')
  await page.getByRole('textbox', { name: 'Email' }).fill('aina@example.com')
  await on.click()
  await expect(page.getByRole('slider', { name: /How tall/ })).toBeVisible()
  await page.getByRole('button', { name: 'What does it cover?' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Go without' }).click()
  await expect(bill).not.toContainText('If plans change')
  await on.click()

  await page.getByLabel('A code from a friend').first().click()
  await page.keyboard.type('246810')
  await expect(bill).toContainText('Friends of the reef')
  const slide = page.locator('.glass-slide button')
  await expect(slide).toBeDisabled()
  await page.getByRole('button', { name: 'Type it' }).click()
  await page.keyboard.type('Aina')
  await expect(slide).toBeEnabled()
  await slide.focus()
  for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('You are coming!')
  await expect(page.locator('.glass-ticket')).toContainText('Aina, by speedboat')
  await expect(page.locator('.glass-toaster')).toContainText('Your boat is waiting')

  const file = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Save the dates' }).click()
  expect((await file).suggestedFilename()).toMatch(/\.ics$/)
  await page.getByRole('button', { name: 'Plan the days' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your trip')
  await expect(page.locator('.sc-page')).not.toContainText('Nothing is booked yet')
})

test('the pages of the showcase are reached from the header, the dock and the keyboard', async ({ page }) => {
  await open(page)
  await page.getByRole('navigation', { name: 'Pages' }).getByRole('button', { name: 'Room' }).click()
  await expect(page).toHaveURL(/#room$/)
  await expect(page.locator('#sc-main')).toBeFocused()
  await page.goBack()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Leave the')
  await page.keyboard.press('Control+k')
  await page.keyboard.type('hammock')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Book Hammock house')
  await page.getByRole('button', { name: 'Plan' }).click()
  await page.getByRole('link', { name: /The sea today/ }).click()
  await expect(page.locator('.glass-window')).toContainText('High water')
  await page.getByRole('button', { name: /^News/ }).click()
  await expect(page.locator('.sc-news')).toContainText('Turtles tonight')
})

test('looking inside names a component and opens its page', async ({ page, context }) => {
  await open(page, 'room')
  await page.getByRole('button', { name: 'Look inside' }).click()
  await page.locator('.glass-dial').hover()
  await expect(page.locator('.sc-frame')).toHaveText('Glass Dial')
  const docs = context.waitForEvent('page')
  await page.locator('.glass-dial').click()
  expect((await docs).url()).toContain('/docs/glass-dial')
  await page.keyboard.press('Escape')
  await expect(page.locator('.sc-inside')).toHaveCount(0)
})
