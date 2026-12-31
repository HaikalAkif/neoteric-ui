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

test('slider marks show the steps, and a press on one goes there', async ({ page }) => {
  await open(page, 'slider')
  const charge = page.getByRole('slider', { name: 'Charge limit' })
  const marks = page.locator('.glass-range-marks')
  await expect(marks.locator('> span')).toHaveText(['80%', '85%', '90%', '95%', '100%'])
  await expect(marks.locator('[data-on]')).toHaveText('90%')
  await charge.press('ArrowRight')
  await expect(marks.locator('[data-on]')).toHaveText('95%')
  await marks.getByText('80%').click()
  await expect(charge).toHaveValue('80')
  // The words at the ends stay between the ends of the line, and none touches the next.
  const line = (await charge.boundingBox())!
  const boxes = await marks.locator('> span').evaluateAll((all) => all.map((e) => e.getBoundingClientRect().toJSON() as DOMRect))
  expect(boxes[0].left).toBeGreaterThanOrEqual(line.x - 0.5)
  expect(boxes[4].right).toBeLessThanOrEqual(line.x + line.width + 0.5)
  for (let i = 1; i < 5; i++) expect(boxes[i].left).toBeGreaterThan(boxes[i - 1].right)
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

test('a hover card waits, stays under the pointer, and opens for the keyboard', async ({ page, browserName }) => {
  await open(page, 'hover')
  const card = page.getByRole('group', { name: 'About Salang' })
  await page.getByRole('link', { name: 'Salang' }).hover()
  await expect(card).toBeVisible()
  await card.hover()
  await page.waitForTimeout(400)
  await expect(card).toBeVisible()
  await page.mouse.move(2, 2)
  await expect(card).toHaveCount(0)
  // Safari goes to links only with the Option key.
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
  await expect(card).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(card).toHaveCount(0)
})

test('a row is pulled aside for its actions, and all the way to run one', async ({ page }) => {
  await open(page, 'swipe')
  const row = page.locator('.glass-swipe').first()
  const box = (await row.boundingBox())!
  const pull = async (from: number, to: number) => {
    await page.mouse.move(box.x + from, box.y + 30)
    await page.mouse.down()
    await page.mouse.move(box.x + (from + to) / 2, box.y + 30, { steps: 6 })
    await page.mouse.move(box.x + to, box.y + 30, { steps: 6 })
    await page.waitForTimeout(120)
    await page.mouse.up()
  }
  await pull(250, 120)
  await expect(row.getByRole('button', { name: 'Delete' })).toBeInViewport()
  await page.keyboard.press('Escape')
  await expect(page.locator('.glass-swipe')).toHaveCount(3)
  await page.mouse.click(box.x + 40, box.y + 30)
  await page.waitForTimeout(500)
  await pull(box.width - 10, 20)
  await expect(page.locator('.glass-swipe')).toHaveCount(2)
})

test('the menus of a header follow the pointer and the keyboard', async ({ page }) => {
  await open(page, 'header')
  await page.getByRole('button', { name: 'Beaches' }).hover()
  await expect(page.getByRole('link', { name: 'Salang' })).toBeVisible()
  await page.getByRole('button', { name: 'Plan' }).hover()
  await expect(page.getByRole('link', { name: 'Getting there' })).toBeVisible()
  await page.mouse.move(400, 540)
  await expect(page.getByRole('link', { name: 'Getting there' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Beaches' }).focus()
  await page.keyboard.press('Enter')
  await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('link', { name: 'Juara' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Beaches' })).toBeFocused()
})

test('a toolbar is one stop, with arrows inside', async ({ page }) => {
  await open(page, 'toolbar')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Undo' })).toBeFocused()
  await page.keyboard.press('End')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('button', { name: 'List' })).toHaveAttribute('aria-pressed', 'true')
})

test('a right click and Shift+F10 open the same actions', async ({ page }) => {
  await open(page, 'context')
  const area = page.getByRole('group', { name: 'Photo of Juara' })
  await area.click({ button: 'right', position: { x: 60, y: 60 } })
  await page.getByRole('menuitem', { name: 'Copy' }).click()
  await expect(area).toContainText('Copied')
  await expect(page.getByRole('menu')).toHaveCount(0)
  await area.focus()
  await page.keyboard.press('Shift+F10')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(area).toContainText('Opened')
})

test('a bloom is pressed, or held and slid over', async ({ page }) => {
  await open(page, 'bloom')
  const main = page.getByRole('button', { name: 'Add to the trip' })
  await main.click()
  await page.getByRole('button', { name: 'Note' }).click()
  await expect(page.locator('.glass-badge')).toHaveText('Note added')
  const box = (await main.boundingBox())!
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2]
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.waitForTimeout(500)
  const photo = (await page.locator('.glass-bloom-item').first().boundingBox())!
  await page.mouse.move(photo.x + photo.width / 2, photo.y + photo.height / 2, { steps: 8 })
  await page.mouse.up()
  await expect(page.locator('.glass-badge')).toHaveText('Photo added')
})

test('steps go on, and back to one that is done', async ({ page }) => {
  await open(page, 'steps')
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.locator('[aria-current=step]')).toContainText('Guests')
  await page.getByRole('button', { name: /Dates/ }).click()
  await expect(page.locator('[aria-current=step]')).toContainText('Dates')
})

test('confirm asks, waits, and gives a way back', async ({ page }) => {
  await open(page, 'confirm')
  await page.getByRole('button', { name: 'Delete 3 photos' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('button', { name: 'Keep' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Delete 3 photos' })).toBeFocused()
  await page.getByRole('button', { name: 'Delete 3 photos' }).click()
  await page.getByRole('button', { name: 'Delete', exact: true }).click()
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(page.getByRole('button', { name: 'Delete 3 photos' })).toBeVisible()
})

test('a quantity grows out of a button, and goes back into it', async ({ page }) => {
  await open(page, 'quantity')
  await page.getByRole('button', { name: 'Add: masks' }).click()
  await page.getByRole('button', { name: 'One more masks' }).click()
  await expect(page.getByRole('status', { name: 'masks' })).toContainText('2')
  await page.getByRole('button', { name: 'One less masks' }).click()
  await page.getByRole('button', { name: 'Remove masks' }).click()
  await expect(page.getByRole('button', { name: 'Add: masks' })).toBeFocused()
})

test('stars by pointer and by arrow', async ({ page }) => {
  await open(page, 'rating')
  await page.locator('.glass-rating label').nth(1).click()
  await expect(page.getByRole('radio', { name: '2, Rough' })).toBeChecked()
  // A press does not bring the focus in Safari.
  await page.getByRole('radio', { name: '2, Rough' }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('radio', { name: '3, Fine' })).toBeChecked()
})

test('text is changed in its place, and Escape leaves it', async ({ page }) => {
  await open(page, 'edit')
  const name = page.getByRole('button', { name: /^Name of the trip/ })
  await name.click()
  await page.keyboard.type('Two weeks on Tioman')
  await page.keyboard.press('Enter')
  await expect(name).toContainText('Two weeks on Tioman')
  await expect(name).toBeFocused()
  await page.keyboard.press('Enter')
  await page.keyboard.type('Nothing')
  await page.keyboard.press('Escape')
  await expect(name).toContainText('Two weeks on Tioman')
  // All of it can be read.
  expect(await name.locator('span').evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0)
})

test('options are radio buttons, and one that is off is skipped', async ({ page }) => {
  await open(page, 'options')
  await page.getByRole('radio', { name: 'Ferry' }).focus()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('radio', { name: 'Plane' })).toBeChecked()
  await page.keyboard.press('ArrowLeft')
  await expect(page.getByRole('radio', { name: 'Plane' })).not.toBeChecked()
})

test('a histogram counts what is in the range', async ({ page }) => {
  await open(page, 'histogram')
  const count = page.locator('.glass-histogram small')
  const before = await count.textContent()
  await page.getByRole('slider').last().focus()
  for (let i = 0; i < 8; i++) await page.keyboard.press('ArrowRight')
  await expect(count).not.toHaveText(before!)
})

test('a ruler is pulled, and moves with the keys', async ({ page }) => {
  await open(page, 'ruler')
  const ruler = page.getByRole('slider')
  await ruler.focus()
  await page.keyboard.press('ArrowRight')
  await expect(ruler).toHaveAttribute('aria-valuenow', '12.5')
  await page.waitForTimeout(400)
  const box = (await ruler.boundingBox())!
  await page.mouse.move(box.x + 200, box.y + 20)
  await page.mouse.down()
  await page.mouse.move(box.x + 145, box.y + 20, { steps: 10 })
  await page.waitForTimeout(200)
  await page.mouse.up()
  await expect(ruler).toHaveAttribute('aria-valuenow', '15')
})

test('a stay is two days, and starts anew with a third', async ({ page }) => {
  await open(page, 'dates')
  const foot = page.locator('.glass-dates-foot p')
  await page.getByRole('button', { name: 'Clear' }).click()
  await expect(foot).toHaveText('Choose the first day')
  await page.getByRole('button', { name: 'Next month' }).click()
  const month = page.getByRole('grid').first()
  await month.getByRole('button', { name: /\b10\b/ }).click()
  await month.getByRole('button', { name: /\b14\b/ }).click()
  await expect(foot).toContainText('4 nights')
  await month.getByRole('button', { name: /\b20\b/ }).click()
  await expect(foot).toContainText('until when?')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Enter')
  await expect(foot).toContainText('1 night')
})

test('picks stay open while they are ticked', async ({ page }) => {
  await open(page, 'picks')
  const field = page.getByRole('combobox')
  await field.click()
  await page.getByRole('option', { name: 'Waves' }).click()
  await page.getByRole('option', { name: 'Reefs' }).click()
  await expect(page.getByRole('listbox')).toBeVisible()
  await expect(field).toHaveAccessibleDescription('Walks in the forest, Waves')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('listbox')).toHaveCount(0)
})

test('a signature is drawn, taken back, or typed', async ({ page }) => {
  await open(page, 'signature')
  const board = page.locator('.glass-signature > svg')
  const box = (await board.boundingBox())!
  await page.mouse.move(box.x + 60, box.y + 80)
  await page.mouse.down()
  for (let i = 1; i < 14; i++) await page.mouse.move(box.x + 60 + i * 14, box.y + 80 + Math.sin(i) * 30)
  await page.mouse.up()
  await expect(board).toHaveAccessibleName('Signed')
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(board).toHaveAccessibleName(/^Empty/)
  await page.getByRole('button', { name: 'Type it' }).click()
  await page.keyboard.type('Aina')
  await expect(page.getByRole('textbox', { name: 'Your name' })).toHaveValue('Aina')
})

test('bars and days are read with the keys', async ({ page }) => {
  await open(page, 'bars')
  const bars = page.getByRole('slider')
  await bars.focus()
  await page.keyboard.press('Home')
  await expect(bars).toHaveAttribute('aria-valuetext', /^Mon/)
  await page.getByRole('button', { name: 'Show as a table' }).click()
  await expect(page.getByRole('row')).toHaveCount(7)
  await open(page, 'heatmap')
  const days = page.getByRole('slider')
  const last = await days.getAttribute('aria-valuetext')
  await days.focus()
  await page.keyboard.press('ArrowLeft')
  await expect(days).not.toHaveAttribute('aria-valuetext', last!)
})

test('a skeleton gives way to the real thing', async ({ page }) => {
  await open(page, 'skeleton')
  await expect(page.locator('.glass-skeleton')).toHaveAttribute('aria-busy', 'true')
  await page.getByRole('button').first().click()
  await expect(page.locator('.glass-skeleton-real')).toBeVisible()
})

test('a checklist folds, and says when it is done', async ({ page }) => {
  await open(page, 'checklist')
  await page.getByRole('checkbox', { name: /sunscreen/ }).check()
  await page.getByRole('checkbox', { name: /cash/ }).check()
  await expect(page.getByRole('status')).toHaveText('You are ready to go')
  await page.getByRole('button', { name: /Before you go/ }).click()
  await expect(page.locator('.glass-checklist-body')).toHaveAttribute('inert')
  await expect.poll(() => page.locator('.glass-checklist-body').evaluate((el) => el.clientHeight)).toBe(0)
})

test('a reaction adds one, and takes it back', async ({ page }) => {
  await open(page, 'reactions')
  await page.getByRole('button', { name: 'Love it, 23' }).click()
  await page.getByRole('button', { name: 'Love it, 24' }).click()
  await expect(page.getByRole('button', { name: 'Love it, 23' })).toHaveAttribute('aria-pressed', 'false')
})

test('a card turns over', async ({ page }) => {
  await open(page, 'tilt')
  await page.getByRole('button', { name: 'Turn the card over' }).click()
  await expect(page.getByText('For the crew')).toBeVisible()
  await page.getByRole('button', { name: 'Turn the card over' }).click()
  await expect(page.getByText('Nur Aina')).toBeVisible()
})

test('a ticket settles back when it is let go too early, and tears', async ({ page }) => {
  await open(page, 'ticket')
  const ticket = page.locator('.glass-ticket')
  const box = (await page.locator('.glass-ticket-stub').boundingBox())!
  const pull = async (far: number) => {
    await page.mouse.move(box.x + 60, box.y + 20)
    await page.mouse.down()
    await page.mouse.move(box.x + 60 + far, box.y + 30, { steps: 12 })
    await page.mouse.up()
  }
  await pull(60)
  await expect(ticket).not.toHaveAttribute('data-torn')
  await expect(ticket.locator('[data-broken]')).toHaveCount(0)
  await pull(170)
  await expect(ticket).toHaveAttribute('data-torn')
  await page.getByRole('button', { name: 'Print another' }).click()
  await expect(ticket).not.toHaveAttribute('data-torn')
})

test('covers are thrown, pressed, and moved with the keys', async ({ page }) => {
  await open(page, 'coverflow')
  const plate = page.locator('.glass-coverflow-plate strong')
  await expect(plate).toHaveText('Nipah')
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(plate).toHaveText('Tekek')
  await page.waitForTimeout(700)
  const box = (await page.locator('.glass-coverflow-room').boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + 60)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2 + 260, box.y + 60, { steps: 10 })
  await page.waitForTimeout(150)
  await page.mouse.up()
  await expect(plate).not.toHaveText('Tekek')
  await page.getByRole('button', { name: 'Previous' }).focus()
  await page.keyboard.press('End')
  await expect(plate).toHaveText('Genting')
})

test('quick presses along the covers add up', async ({ page }) => {
  await open(page, 'coverflow')
  const back = page.getByRole('button', { name: 'Previous' })
  await back.click()
  await back.click()
  await expect(page.locator('.glass-coverflow-one').first()).toHaveAttribute('aria-current')
  await expect(back).toHaveAttribute('aria-disabled')
})

test('a deck says on glass that it is empty, and gives the last card back', async ({ page }) => {
  await open(page, 'deck')
  for (const name of ['Juara', 'Salang', 'Nipah', 'Tekek', 'Mukut']) {
    await expect(page.locator('.glass-deck li:not([inert]) strong')).toHaveText(name)
    await page.getByRole('button', { name: 'Keep' }).click()
  }
  await expect(page.locator('.glass-pane.glass-deck-empty')).toBeVisible()
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(page.locator('.glass-deck li:not([inert]) strong')).toHaveText('Mukut')
})

test('the glass of an action is as wide as the action while its words change', async ({ page }) => {
  await open(page, 'action')
  const button = page.locator('.glass-action').first()
  // Without WebGL, as in Firefox on GitHub, the glass is plain and has no canvas.
  if (await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))) await expect(button.locator('xpath=ancestor-or-self::*').locator('.glass-pane-canvas').first()).toBeAttached()
  await button.evaluate((el) => {
    const off: number[] = []
    const widths = new Set<number>()
    Object.assign(window, { off, widths })
    const look = () => {
      const pane = el.closest('.glass-pane') ?? el.querySelector('.glass-pane') ?? el
      widths.add(Math.round((pane as HTMLElement).offsetWidth))
      const glass = pane.querySelector('.glass-pane-canvas') ?? pane
      off.push(Math.abs(pane.getBoundingClientRect().width - glass.getBoundingClientRect().width))
      requestAnimationFrame(look)
    }
    look()
  })
  await button.click()
  await expect.poll(() => page.evaluate(() => (window as unknown as { widths: Set<number> }).widths.size)).toBeGreaterThan(3)
  await page.waitForTimeout(400)
  expect(Math.max(...(await page.evaluate(() => (window as unknown as { off: number[] }).off)))).toBeLessThan(3)
})

test('a press on the line of a range takes the nearer end along', async ({ page }) => {
  await open(page, 'range')
  const low = page.getByRole('slider', { name: 'Lowest price' })
  const [line, before] = [(await page.locator('.glass-span > div').first().boundingBox())!, Number(await low.inputValue())]
  await page.mouse.move(line.x + 8, line.y + line.height / 2)
  await page.mouse.down()
  const pressed = Number(await low.inputValue())
  expect(pressed).toBeLessThan(before)
  await page.mouse.move(line.x + line.width * 0.4, line.y + line.height / 2, { steps: 4 })
  await page.mouse.up()
  expect(Number(await low.inputValue())).toBeGreaterThan(pressed)
})

test('a press beside the text puts the cursor into the field', async ({ page }) => {
  await open(page, 'money')
  const field = page.locator('.glass-field').first()
  const box = (await field.boundingBox())!
  await page.mouse.click(box.x + box.width - 12, box.y + box.height - 6)
  await expect(field.locator('input')).toBeFocused()
})

test('a long way of breadcrumbs folds, and comes out by the keyboard', async ({ page }) => {
  await open(page, 'breadcrumbs')
  const way = page.getByRole('navigation', { name: 'Breadcrumbs' })
  await expect(way.getByRole('listitem')).toHaveText(['Library', '', 'Kedah', 'Langkawi'])
  await way.getByRole('button', { name: 'Show 2 more' }).focus()
  await page.keyboard.press('Enter')
  await expect(way.getByRole('listitem')).toHaveCount(5)
  await expect(way.getByRole('button', { name: 'Trips' })).toBeFocused()
  await way.getByRole('button', { name: 'Malaysia' }).click()
  await expect(way.locator('[aria-current=page]')).toHaveText('Malaysia')
})

test('pagination says on a phone that pages are left out', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 })
  await open(page, 'pagination')
  await expect(page.locator('.glass-pages > span:visible')).toHaveCount(2)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
})

test('what flies away does not make the page wider', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 })
  await open(page, 'notifications')
  const box = (await page.getByText('The ferry leaves at 9:15').boundingBox())!
  await page.mouse.move(box.x + 20, box.y + 8)
  await page.mouse.down()
  await page.mouse.move(box.x + 180, box.y + 8, { steps: 5 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  await page.mouse.up()
  await expect(page.getByText('The ferry leaves at 9:15')).toHaveCount(0)
})

test('the keyboard stays with the cover in front', async ({ page }) => {
  await open(page, 'coverflow')
  const front = page.locator('.glass-coverflow-one[aria-current]')
  await front.focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('.glass-coverflow-plate strong')).toHaveText('Tekek')
  await expect(front).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('.glass-coverflow-plate strong')).toHaveText('Tekek')
})

test('a row that was only pressed does not follow the pointer later', async ({ page }) => {
  await open(page, 'swipe')
  const row = page.locator('.glass-swipe').first()
  const box = (await row.boundingBox())!
  await page.mouse.move(box.x + 100, box.y + 3)
  await page.mouse.down()
  await page.mouse.move(box.x + 100, box.y - 1)
  await page.mouse.up()
  await page.mouse.move(box.x + 100, box.y + 4)
  await page.mouse.move(box.x + 160, box.y + 4, { steps: 5 })
  await expect(row).not.toHaveAttribute('data-held')
  await expect(row).toHaveCSS('--at', '0px')
})

test.describe('by touch', () => {
  test.use({ hasTouch: true })
  test('a tap opens a menu of the header, and a second one closes it', async ({ page }) => {
    await open(page, 'header')
    const button = page.locator('.glass-header nav button').first()
    test.skip(!(await button.count()), 'The preview is narrow')
    await button.tap()
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await button.tap()
    await expect(button).toHaveAttribute('aria-expanded', 'false')
  })
})
