import { test, expect } from './fixtures'
import { finishLadyPeiTurns, startBotGame } from './game-helpers'

test('play a representative season and abort', async ({ page }) => {
  await startBotGame(page)
  await expect(page.locator('h1')).toHaveText('Autumn Year 1')
  await expect(page.getByRole('link', { name: 'Back', exact: true })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Abort Game' })).toBeVisible()
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.locator('h1')).toHaveText('Player: 1')
  await page.getByRole('link', { name: 'Back', exact: true }).click()
  await expect(page.locator('h1')).toHaveText('Autumn Year 1')
  await expect(page.getByRole('link', { name: 'Back', exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: 'Other Action' }).click()
  await expect(page.locator('h1')).toHaveText('Lady Pei: 1')
  await page.getByRole('button', { name: 'Next' }).click()

  await expect(page.locator('h1')).toHaveText('Player: 2')
  await page.getByRole('button', { name: 'Pass', exact: true }).click()
  await page.locator('#passModal').getByRole('button', { name: 'Pass', exact: true }).click()
  await finishLadyPeiTurns(page)
  await expect(page.locator('h1')).toHaveText('Winter Year 1')
  await expect(page.getByRole('link', { name: 'Back', exact: true })).toBeVisible()

  await page.getByRole('button', { name: 'Abort Game' }).click()
  await page.locator('#endGameModal').getByRole('button', { name: 'Abort Game' }).click()
  await expect(page.locator('h1')).toHaveText('Bloomworks Solo Helper')
})
