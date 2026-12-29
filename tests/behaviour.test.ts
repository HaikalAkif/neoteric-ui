import type { Page } from '@playwright/test'

import { expect, test } from './test'

// What people do with the components, by pointer and by keyboard.

const open = async (page: Page, name: string) => {
  await page.goto(`/preview/glass-${name}`)
  await expect(page.locator('.preview > :not(.glass-scene-canvas)').first()).toBeVisible()
}
const lens = (page: Page) => page.locator('[data-lens-on]')

test('button', async ({ page }) => {
  await open(page, 'button')
  await page.getByRole('button', { name: 'Save the photo' }).click()
  await expect(page.getByRole('button', { name: 'Saved' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Print' })).toBeDisabled()
})

test('tabs move with the arrows', async ({ page }) => {
  await open(page, 'tabs')
  const tabs = page.getByRole('tab')
  await tabs.first().click()
  await page.keyboard.press('ArrowRight')
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
  await page.keyboard.press('End')
  await expect(tabs.last()).toHaveAttribute('aria-selected', 'true')
})

test('menu opens, runs, and gives the focus back', async ({ page }) => {
  await open(page, 'menu')
  const button = page.getByRole('button').first()
  await button.focus()
  await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('menuitem')).toHaveCount(4)
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('menuitem')).toHaveCount(0)
  await expect(button).toContainText('Moved')
  await expect(button).toBeFocused()
  await button.click()
  await expect(page.getByRole('menuitem')).toHaveCount(4)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('menuitem')).toHaveCount(0)
})

test('dialog keeps the focus and gives it back', async ({ page }) => {
  await open(page, 'dialog')
  const button = page.getByRole('button').first()
  await button.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  for (let i = 0; i < 4; i++) await page.keyboard.press('Tab')
  expect(await page.evaluate(() => document.activeElement === document.body || !!document.activeElement!.closest('dialog'))).toBe(true)
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog[open]')).toHaveCount(0)
  await expect(button).toBeFocused()
})

test('switch, checkbox and radio', async ({ page }) => {
  await open(page, 'switch')
  await page.getByRole('switch', { name: 'Aeroplane mode' }).press('Space')
  await expect(page.getByRole('switch', { name: 'Aeroplane mode' })).toBeChecked()
  await expect(page.getByRole('switch', { name: 'Wi-Fi' })).toBeDisabled()

  await open(page, 'checkbox')
  const all = page.getByRole('checkbox', { name: 'Back up' })
  expect(await all.evaluate((e: HTMLInputElement) => e.indeterminate)).toBe(true)
  await page.getByText('Videos').click()
  await page.getByRole('checkbox', { name: 'Places' }).press('Space')
  await expect(all).toBeChecked()

  await open(page, 'radio')
  await page.getByRole('radio', { name: 'In the evening' }).focus()
  await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('radio', { name: 'Never' })).toBeChecked()
})

test('slider has a name, and moves by key and by pointer', async ({ page }) => {
  await open(page, 'slider')
  const volume = page.getByRole('slider', { name: 'Volume' })
  await volume.press('ArrowRight')
  await expect(volume).toHaveValue('41')
  const box = (await volume.boundingBox())!
  await page.mouse.click(box.x + box.width * 0.8, box.y + box.height / 2)
  await expect.poll(async () => Number(await volume.inputValue())).toBeGreaterThan(70)
})

test('segmented: the lens goes to the choice', async ({ page }) => {
  await open(page, 'segmented')
  await page.getByText('Month').click()
  await expect(lens(page)).toHaveText('Month')
  await page.getByRole('radio', { name: 'Month' }).press('ArrowLeft')
  await expect(page.getByRole('radio', { name: 'Week' })).toBeChecked()
  await expect(lens(page)).toHaveText('Week')
})

test('stepper stops at its end', async ({ page }) => {
  await open(page, 'stepper')
  const guests = page.getByRole('spinbutton', { name: 'Guests' })
  await guests.press('ArrowUp')
  await expect(guests).toHaveAttribute('aria-valuenow', '3')
  await guests.press('End')
  await expect(guests).toHaveText('8')
  await expect(page.getByRole('button', { name: 'More' }).first()).toBeDisabled()
})

test('combobox filters, takes, and brings back', async ({ page }) => {
  await open(page, 'combobox')
  const box = page.getByRole('combobox')
  await box.click()
  await box.fill('ku')
  await expect(page.getByRole('option')).toHaveCount(2)
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(box).toHaveValue('Kuching')
  await box.fill('zz')
  await page.keyboard.press('Escape')
  await expect(box).toHaveValue('Kuching')
  await expect(page.getByRole('listbox')).toHaveCount(0)
})

test('calendar by keyboard', async ({ page }) => {
  await open(page, 'calendar')
  const month = page.locator('.glass-calendar strong')
  const was = await month.textContent()
  await page.locator('td[aria-selected=true] button').focus()
  await page.keyboard.press('PageDown')
  await expect(month).not.toHaveText(was!)
  await page.getByRole('button', { name: 'Previous month' }).click()
  await expect(month).toHaveText(was!)
})

test('accordion hides what is closed', async ({ page }) => {
  await open(page, 'accordion')
  const question = page.getByRole('button', { name: 'Can I change' })
  await question.click()
  await expect(question).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('[aria-expanded=true]')).toHaveCount(1)
  await question.click()
  await expect(page.locator('.glass-accordion-body[inert]')).toHaveCount(3)
})

test('kanban cards move by keyboard, and Escape puts them back', async ({ page }) => {
  await open(page, 'kanban')
  const cards = (name: string) => page.getByRole('region', { name }).locator('li strong')
  const before = await cards('Doing').allTextContents()
  const grip = page.getByRole('button', { name: 'Move Borrow' })
  await grip.focus()
  await page.keyboard.press('Enter')
  await page.keyboard.press('ArrowRight')
  await expect(cards('Doing')).toHaveCount(before.length + 1)
  await expect(grip).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(cards('Doing')).toHaveText(before)
})

test('toast can be undone', async ({ page }) => {
  await open(page, 'toast')
  await page.getByRole('button', { name: 'Send' }).click()
  await expect(page.getByText('Message sent').first()).toBeVisible()
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(page.getByText('Message taken back').first()).toBeVisible()
})

test('stack opens and closes with Escape', async ({ page }) => {
  await open(page, 'stack')
  const button = page.getByRole('button', { expanded: false }).first()
  await button.click()
  await expect(page.getByRole('button', { expanded: true })).toHaveCount(1)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { expanded: true })).toHaveCount(0)
})

test('chat sends, streams, stops, and stays where someone scrolled', async ({ page }) => {
  await open(page, 'chat')
  await page.getByRole('button', { name: 'What should I pack?' }).click()
  await expect(page.locator('.glass-chat li')).toHaveCount(2)
  await page.getByRole('button', { name: 'Stop' }).click()
  await expect(page.getByRole('button', { name: 'Send' })).toBeDisabled()
  const cut = await page.locator('.glass-chat li').last().textContent()

  const box = page.getByRole('textbox')
  await box.fill('Two')
  await box.press('Shift+Enter')
  await box.pressSequentially('lines')
  await box.press('Enter')
  await expect(box).toHaveValue('')
  await expect(page.locator('.glass-chat li').nth(2)).toContainText('Two\nlines')
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible({ timeout: 10_000 })
  await expect(page.locator('.glass-chat li').nth(1)).toHaveText(cut!)
  const log = page.locator('.glass-chat-log')
  const gap = () => log.evaluate((e) => Math.round(e.scrollHeight - e.scrollTop - e.clientHeight))
  await expect.poll(gap).toBeLessThan(2)

  await box.fill('And the plan?')
  await box.press('Enter')
  await expect(page.locator('.glass-chat li')).toHaveCount(6)
  await log.evaluate((e) => (e.scrollTop = 0))
  await page.getByRole('button', { name: 'Latest' }).click()
  await expect.poll(gap).toBeLessThan(2)
  await expect(page.getByRole('button', { name: 'Latest' })).toHaveCount(0)
})

test('split: the border goes on after a flick, gives way at its limits and springs back', async ({ page }) => {
  await open(page, 'split')
  const handle = page.getByRole('separator')
  const press = () => page.locator('.glass-split').evaluate((e) => Math.abs(Number(e.style.getPropertyValue('--press'))))
  const at = async () => {
    const box = (await handle.boundingBox())!
    return [box.x + box.width / 2, box.y + box.height / 2] as const
  }
  const [x, y] = await at()
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 200, y, { steps: 5 })
  await page.mouse.move(x + 600, y, { steps: 5 })
  expect(await press()).toBeGreaterThan(0.5)
  await expect(handle).toHaveAttribute('aria-valuenow', '75')
  await page.mouse.up()
  await expect.poll(press).toBe(0)

  await handle.press('Enter')
  await expect(handle).toHaveAttribute('aria-valuenow', '42')
  await expect.poll(async () => Math.abs((await at())[0] - x)).toBeLessThan(1)
  await handle.press('ArrowLeft')
  await expect(handle).toHaveAttribute('aria-valuenow', '38')
  await handle.press('Home')
  await expect(handle).toHaveAttribute('aria-valuenow', '25')
})

test('a press that begins inside a dialog does not close it', async ({ page }) => {
  await open(page, 'dialog')
  await page.getByRole('button').first().click()
  const title = (await page.getByRole('dialog').getByRole('heading').boundingBox())!
  await page.mouse.move(title.x + 10, title.y + 10)
  await page.mouse.down()
  await page.mouse.move(10, 10, { steps: 4 })
  await page.mouse.up()
  await expect(page.locator('dialog[open]')).toHaveCount(1)
  await page.mouse.click(10, 10)
  await expect(page.locator('dialog[open]')).toHaveCount(0)
})

test('menu: a letter finds an action, and arrow up opens it at the end', async ({ page }) => {
  await open(page, 'menu')
  const button = page.getByRole('button').first()
  await button.focus()
  await page.keyboard.press('ArrowUp')
  await expect(page.getByRole('menuitem').last()).toBeFocused()
  const first = page.getByRole('menuitem').first()
  await page.keyboard.press((await first.locator('span').textContent())![0].toLowerCase())
  await expect(first).toBeFocused()
})

test('the keyboard keeps its place at the ends', async ({ page }) => {
  await open(page, 'dock')
  const buttons = page.getByRole('toolbar').getByRole('button')
  await buttons.first().focus()
  await page.keyboard.press('ArrowLeft')
  await expect(buttons.last()).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(buttons.first()).toBeFocused()

  await open(page, 'pagination')
  const back = page.getByRole('button', { name: 'Previous page' })
  await back.focus()
  for (let i = 0; i < 12; i++) await page.keyboard.press('Enter')
  await expect(page.locator('[aria-current=page]')).toHaveText('1')
  await expect(back).toHaveAttribute('aria-disabled', 'true')
  await expect(back).toBeFocused()

  await open(page, 'notifications')
  const cards = page.locator('.glass-notes li')
  const title = await cards.nth(1).locator('strong').textContent()
  await cards.first().getByRole('button', { name: /^Dismiss/ }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('button', { name: `Dismiss ${title}` })).toBeFocused()
})

test('combobox opens from its arrow and ticks the chosen one', async ({ page }) => {
  await open(page, 'combobox')
  await page.locator('.glass-chevron').click()
  await expect(page.getByRole('combobox')).toBeFocused()
  await expect(page.locator('[role=option][aria-selected=true] svg')).toHaveCount(1)
  await page.locator('.glass-chevron').click()
  await expect(page.getByRole('listbox')).toHaveCount(0)
})
