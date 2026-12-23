import { test, expect } from './fixtures'
import type { State } from '../../src/store/state'
import Job from '../../src/services/enum/Job'

test('job starting money is shown during setup and saved when the game starts', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Play Game' }).click()
  await page.getByRole('button', { name: 'Game Setup' }).click()
  await expect(page.getByText('You start with $6.', { exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Back', exact: true }).click()

  await page.getByLabel('Choose your job:').selectOption(Job.SILVERSPOON)
  await page.getByRole('button', { name: 'Game Setup' }).click()
  await expect(page.getByText('You start with $11.', { exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Back', exact: true }).click()

  await page.getByLabel('Choose your job:').selectOption(Job.DENTIST)
  await page.getByRole('button', { name: 'Game Setup' }).click()
  await expect(page.getByText('You start with $4.', { exact: true })).toBeVisible()
  await page.locator('.flower-btn').first().click()
  await page.locator('.flower-btn').nth(1).click()
  await page.locator('.flower-btn').nth(2).click()
  await page.getByRole('button', { name: 'Start Game' }).click()
  await page.reload({ waitUntil: 'domcontentloaded' })
  await expect(page.locator('h1')).toHaveText('Autumn Year 1')
  const startingMoney = await page.evaluate(() => {
    const persisted = localStorage.getItem('@brdgm/bloomworks-solo-helper.state')
    if (!persisted) {
      throw new Error('Missing persisted game state')
    }
    const state: State = JSON.parse(persisted)
    return state.setup.startingMoney
  })
  expect(startingMoney).toBe(4)
})
