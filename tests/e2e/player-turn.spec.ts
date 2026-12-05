import { test, expect } from './fixtures'
import { startBotGame } from './game-helpers'

test('Back restores the player turn and preserves Lady Pei\'s card', async ({ page }) => {
  await startBotGame(page)
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: 'Other Action' }).click()
  await expect(page.locator('h1')).toHaveText('Lady Pei: 1')
  const card = page.locator('.actionBox .id')
  await expect(card).toHaveText(/\S/)
  const cardId = await card.innerText()

  await page.getByRole('link', { name: 'Back' }).click()
  await expect(page.locator('h1')).toHaveText('Player: 1')
  await page.getByRole('button', { name: 'Buy Flower' }).click()
  await page.locator('#buyFlowerModal .flower-btn').first().click()
  await expect(page.locator('#buyFlowerModal')).toContainText('Total Cost:$4')
  await page.locator('#buyFlowerModal').getByRole('button', { name: 'OK' }).click()
  await expect(page.locator('h1')).toHaveText('Lady Pei: 1')
  await expect(page.locator('.actionBox .id')).toHaveText(cardId)
})
