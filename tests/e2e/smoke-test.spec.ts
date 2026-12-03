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

/**
 * Plays until the end of game amounts screen: the player always passes immediately, "Next" on all other screens.
 */
async function playToGameEnd(page: Page) : Promise<void> {
  for (let i = 0; i < 1000; i++) {
    const heading = await page.locator('h1').textContent()
    if (heading == 'End of Game Amounts') {
      return
    }
    const url = page.url()
    if (heading?.startsWith('Player')) {
      await page.getByRole('button', { name: 'Pass', exact: true }).click()
      await page.locator('#passModal').getByRole('button', { name: 'Pass', exact: true }).click()
    }
    else {
      await page.getByRole('button', { name: 'Next' }).click()
    }
    await page.waitForURL(newUrl => newUrl.toString() != url)
  }
}

test('full game', async ({ page }) => {
  test.setTimeout(180_000)
  await page.goto('/')
  await page.getByRole('link', { name: 'Play Game' }).click()
  await page.getByRole('button', { name: 'Game Setup' }).click()
  const flowerButtons = page.locator('.flower-btn')
  await flowerButtons.nth(0).click()
  await flowerButtons.nth(1).click()
  await flowerButtons.nth(2).click()
  await page.getByRole('button', { name: 'Start Game' }).click()

  // 12 seasons
  await playToGameEnd(page)
  await expect(page).toHaveURL(/\/round\/12\/gameEnd\/amounts$/)

  // end of game scoring
  await page.getByLabel('Score Track VP: Player').fill('50')
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.locator('h1')).toHaveText('End of Game')
  await expect(page.locator('tfoot td').first()).toHaveText('50')

  // end game
  await page.getByRole('button', { name: 'End Game' }).click()
  await page.locator('#endGameModal').getByRole('button', { name: 'End Game' }).click()
  await expect(page.locator('h1')).toHaveText('Bloomworks Solo Helper')
})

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

  // buy flower
  await page.getByRole('button', { name: 'Buy Flower' }).click()
  await page.locator('#buyFlowerModal .flower-btn').first().click()
  await expect(page.locator('#buyFlowerModal')).toContainText('Total Cost:$4')
  await page.locator('#buyFlowerModal').getByRole('button', { name: 'OK' }).click()
  await expect(page.locator('h1')).toHaveText('Lady Pei: 1')
  await expect(page.locator('.actionBox .id')).toHaveText(cardId ?? '')
  await page.getByRole('button', { name: 'Next' }).click()

  // delivery to the 5th floor, Bike Messenger may make a 2nd delivery
  await expect(page.locator('h1')).toHaveText('Player: 2')
  await page.getByRole('button', { name: 'Make Delivery' }).click()
  await page.getByRole('button', { name: 'Deliver here' }).first().click()
  await expect(page.locator('.alert-info')).toContainText('Bike Messenger')
  await page.getByRole('button', { name: 'Finish Turn' }).click()
  await finishLadyPeiTurns(page)

  // pass, Lady Pei continues until she passes
  await expect(page.locator('h1')).toHaveText('Player: 3')
  await page.getByRole('button', { name: 'Pass', exact: true }).click()
  await expect(page.locator('#passModal')).toContainText('Passing Money:$')
  await page.locator('#passModal').getByRole('button', { name: 'Pass', exact: true }).click()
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
