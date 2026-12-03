import { test, expect, Page } from '@playwright/test'

/**
 * Clicks "Next" on Lady Pei's screens (incl. milestone screens) until another screen is shown.
 */
async function finishLadyPeiTurns(page: Page) : Promise<void> {
  for (let i = 0; i < 100; i++) {
    const heading = await page.locator('h1').textContent()
    if (!heading?.startsWith('Lady Pei')) {
      return
    }
    const url = page.url()
    await page.getByRole('button', { name: 'Next' }).click()
    await page.waitForURL(newUrl => newUrl.toString() != url)
  }
}

test('smoke test', async ({ page }) => {
  await page.goto('/')

  // app home
  await expect(page.locator('h1')).toHaveText('Bloomworks Solo Helper')
  await page.getByRole('link', { name: 'Play Game' }).click()

  // setup game
  await page.getByLabel('Choose your job:').selectOption({ label: 'J12 Bike Messenger' })
  await page.getByRole('button', { name: 'Game Setup' }).click()

  // select first 3 flower colors
  const flowerButtons = page.locator('.flower-btn')
  await flowerButtons.nth(0).click()
  await flowerButtons.nth(1).click()
  await flowerButtons.nth(2).click()

  await page.getByRole('button', { name: 'Start Game' }).click()

  // round 1: you start
  await expect(page.locator('h1')).toHaveText('Autumn Year 1')
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.locator('h1')).toHaveText('Player: 1')
  await page.getByRole('button', { name: 'Other Action' }).click()

  // Lady Pei draws a card - "Back" and repeating the turn shows the same card
  await expect(page.locator('h1')).toHaveText('Lady Pei: 1')
  const cardId = await page.locator('.actionBox .id').textContent()
  await page.getByRole('link', { name: 'Back' }).click()
  await expect(page.locator('h1')).toHaveText('Player: 1')
  await page.getByRole('button', { name: 'Other Action' }).click()
  await expect(page.locator('h1')).toHaveText('Lady Pei: 1')
  await expect(page.locator('.actionBox .id')).toHaveText(cardId ?? '')
  await page.getByRole('button', { name: 'Next' }).click()

  // pass, Lady Pei continues until she passes
  await expect(page.locator('h1')).toHaveText('Player: 2')
  await page.getByRole('button', { name: 'Pass' }).click()
  await expect(page.locator('#passModal')).toContainText('Passing Money:$2')
  await page.locator('#passModal').getByRole('button', { name: 'Pass' }).click()
  await finishLadyPeiTurns(page)

  // round 2: Lady Pei starts
  await expect(page.locator('h1')).toHaveText('Winter Year 1')
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.locator('h1')).toContainText('Lady Pei')

  // abort game
  await page.getByRole('button', { name: 'Abort Game' }).click()
  await page.locator('#endGameModal').getByRole('button', { name: 'Abort Game' }).click()

  // app home
  await expect(page.locator('h1')).toHaveText('Bloomworks Solo Helper')
})
