import { readFileSync } from 'node:fs'

import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'

import { SHELL, USES } from '../src/showcase/uses'
import { expect, test } from './test'

const VIEWS = Object.keys(USES) as (keyof typeof USES)[]
const open = async (page: Page, view: keyof typeof USES = 'today') => {
  await page.goto(`/showcase${view === 'today' ? '' : `#${view}`}`)
  await expect(page.locator(`[data-view=${view}] .md-page h1`)).toBeVisible({ timeout: 15_000 })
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
      test.slow()
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
      await open(page, view)
      const parts = view === 'desk' ? ['Today', 'Air and light', 'Loans', 'Money'] : view === 'works' ? ['Wall', 'Flip', 'Grid', 'List'] : ['']
      for (const part of parts) {
        if (part) await page.locator(view === 'desk' ? '.glass-sidebar' : '.md-tools').getByText(part, { exact: true }).click()
        await page.waitForTimeout(700)
        const { violations } = await new AxeBuilder({ page }).analyze()
        const found = violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target}`))
        // It takes the hidden letters of the picture for part of the text.
        expect(found.filter((f) => !/^label-content-name-mismatch: \.glass-(user|button)$/.test(f)), part).toEqual([])
      }
    })

test('the first page of the showcase scrolls through without an error', async ({ page }) => {
  test.slow()
  await open(page, 'today')
  const end = await page.evaluate(() => document.documentElement.scrollHeight)
  // Whatever goes wrong while the glass is drawn ends up in the list of errors that every test looks at.
  for (let y = 0; y < end; y += 300) {
    await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y)
    await page.waitForTimeout(60)
  }
  await expect(page.locator('.glass-header')).toBeVisible()
})

for (const width of [320, 375, 768, 1440])
  test(`nothing sticks out of the showcase at ${width}`, async ({ page }) => {
    test.slow()
    await page.setViewportSize({ width, height: 800 })
    for (const view of VIEWS) {
      await open(page, view)
      await page.waitForTimeout(500)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), view).toBeLessThanOrEqual(0)
    }
  })

test('a ticket is chosen, paid with nothing, and given back', async ({ page }) => {
  test.slow()
  await open(page, 'tickets')
  const bill = page.getByRole('region', { name: 'Your ticket so far' })
  await expect(bill).toContainText('12:00')
  await expect(bill).toContainText('RM 56')
  await page.getByRole('spinbutton', { name: 'Hour' }).press('ArrowUp')
  await expect(bill).toContainText('12:30')

  const on = page.getByRole('button', { name: 'Go on' })
  await on.click()
  await page.getByRole('switch', { name: /Audio guides/ }).check()
  await expect(bill).toContainText('RM 72')
  await on.click()
  await page.getByRole('textbox', { name: 'Name' }).fill('Mei')
  await page.getByRole('textbox', { name: 'Email' }).fill('mei@example.com')
  await on.click()
  await page.getByLabel('A code from a friend').first().click()
  await page.keyboard.type('246810')
  await expect(bill).toContainText('RM 62')
  await page.getByRole('button', { name: 'What if I cannot come?' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Good' }).click()

  const slide = page.locator('.glass-slide button')
  await slide.focus()
  for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('See you there')
  await expect(page.locator('.glass-ticket')).toContainText('Mei')

  const file = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Save it to your calendar' }).click()
  expect((await file).suggestedFilename()).toMatch(/\.ics$/)
  await page.getByRole('button', { name: 'Plan your visit' }).click()
  await expect(page.locator('.md-route')).toContainText('Your ticket is ready')
})

test('a painting goes on the route and shows on the visit', async ({ page }) => {
  await page.goto('/showcase#work/cloud')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('The Pink Cloud', { timeout: 15_000 })
  await page.getByRole('toolbar', { name: 'Tools' }).getByRole('button', { name: 'Closer' }).click()
  await expect(page.locator('.md-loupe')).toBeVisible()
  await page.getByRole('toolbar', { name: 'Tools' }).getByRole('button', { name: 'Route' }).click()
  await page.locator('.md-head').getByRole('button', { name: /Nur Aina/ }).click()
  await page.getByRole('menuitem', { name: /Your visit/ }).click()
  await expect(page.locator('.md-route-list')).toContainText('The Pink Cloud')
  await expect(page.locator('.md-slices button')).toHaveCount(6)
})

test('the pages of the showcase are reached from the header and the keyboard', async ({ page }) => {
  await open(page)
  await page.getByRole('button', { name: 'See the paintings' }).click()
  await expect(page).toHaveURL(/#works$/)
  await expect(page.locator('#md-main')).toBeFocused()
  await page.goBack()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Museum')
  await page.keyboard.press('Control+k')
  await page.keyboard.type('Vesuvius')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Mount Vesuvius at Midnight')
  await page.getByRole('button', { name: /^News/ }).click()
  await expect(page.locator('.md-news')).toContainText('This Friday the lamps go out')
})

test('the hour on the tape follows the page of the day', async ({ page }) => {
  await open(page)
  const tape = page.getByRole('slider', { name: 'The day' })
  await expect(tape).toHaveAttribute('aria-valuetext', '05:45')
  await page.evaluate(() => scrollTo({ top: 2 * innerHeight, behavior: 'instant' }))
  await expect(tape).toHaveAttribute('aria-valuetext', '12:00')
  await tape.focus()
  for (let i = 0; i < 16; i++) await page.keyboard.press('ArrowRight')
  await expect.poll(() => page.evaluate(() => Math.round((scrollY / innerHeight) * 10) / 10), { timeout: 15_000 }).toBe(3)
})

test('the page follows the tape to its end, however few frames there are', async ({ page }) => {
  test.slow()
  await open(page)
  const tape = page.getByRole('slider', { name: 'The day' })
  await page.evaluate(() => scrollTo({ top: 2 * innerHeight, behavior: 'instant' }))
  await expect(tape).toHaveAttribute('aria-valuetext', '12:00')
  await page.evaluate(() => {
    const real = requestAnimationFrame
    window.requestAnimationFrame = (draw) => window.setTimeout(() => real(draw), 900)
  })
  await tape.focus()
  for (let i = 0; i < 8; i++) await page.keyboard.press('ArrowRight')
  await expect.poll(() => page.evaluate(() => Math.round((scrollY / innerHeight) * 10) / 10), { timeout: 40_000 }).toBe(2.5)
  await expect(tape).toHaveAttribute('aria-valuetext', '14:00')
})

test('the tape moves the page by one key without motion, and then follows the page again', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page)
  const tape = page.getByRole('slider', { name: 'The day' })
  await page.evaluate(() => scrollTo({ top: 2 * innerHeight, behavior: 'instant' }))
  await expect(tape).toHaveAttribute('aria-valuetext', '12:00')
  await tape.focus()
  await page.keyboard.press('ArrowRight')
  await expect(tape).toHaveAttribute('aria-valuetext', '12:15')
  await expect.poll(() => page.evaluate(() => scrollY / innerHeight)).toBeGreaterThan(2.03)
  await page.evaluate(() => scrollTo({ top: innerHeight, behavior: 'instant' }))
  await expect(tape).toHaveAttribute('aria-valuetext', '09:00')
})

test('looking inside names a component and opens its page', async ({ page, context }) => {
  await open(page, 'desk')
  await page.locator('.glass-sidebar').getByText('Air and light').click()
  await page.getByRole('button', { name: 'Look inside' }).click()
  await page.locator('.glass-dial').hover()
  await expect(page.locator('.md-frame')).toHaveText('Glass Dial')
  const docs = context.waitForEvent('page')
  await page.locator('.glass-dial').click()
  expect((await docs).url()).toContain('/docs/glass-dial')
  await page.keyboard.press('Escape')
  await expect(page.locator('.md-inside')).toHaveCount(0)
})

test('a room is opened from the header while the paintings are open', async ({ page }) => {
  await page.goto('/showcase#works')
  const chips = page.getByRole('group', { name: 'Rooms' })
  await expect(chips).toBeVisible({ timeout: 15_000 })
  const nav = page.getByRole('navigation').first()
  const enter = async () => {
    await nav.getByRole('button', { name: 'Paintings' }).focus()
    await page.keyboard.press('Enter')
    await page.locator('.glass-header-panel a').nth(1).click()
    await expect(chips.locator('[aria-pressed="true"]')).toHaveCount(1)
  }
  await enter()
  await expect(page).toHaveURL(/#works\/\w+$/)
  // Taken off, and asked for again.
  await chips.locator('[aria-pressed="true"]').click()
  await expect(chips.locator('[aria-pressed="true"]')).toHaveCount(0)
  await enter()
})

test('a painting is kept from the second page, and the page stays', async ({ page }) => {
  await page.goto('/showcase#works')
  const pages = page.getByRole('navigation', { name: 'More paintings' })
  await expect(page.locator('.md-works')).toBeVisible({ timeout: 15_000 })
  await page.getByRole('radio', { name: 'Grid' }).check({ force: true })
  await pages.getByRole('button', { name: 'Page 2' }).click()
  await page.locator('.md-grid img').first().click({ button: 'right' })
  await page.getByRole('menuitem', { name: /your route/ }).click()
  await expect(pages.locator('[aria-current="page"]')).toContainText('2')
})
