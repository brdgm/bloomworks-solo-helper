import { test, expect } from './fixtures'
import { startBotGame, showBotTurn } from './game-helpers'
import type { State } from '../../src/store/state'
import Flower from '../../src/services/enum/Flower'
import WindowSelection from '../../src/services/enum/WindowSelection'

test('resolved bot actions show compact results and execution-only help', async ({ page }) => {
  test.setTimeout(60_000)
  await startBotGame(page)

  const scenarios = [
    {
      id: 'A101', rotated: false, rightWindow: true, passCardCount: 0, title: 'Window Box',
      cardText: ['Floor 1'],
      helpText: ['Place these flowers from the supply', 'top right'],
      hiddenHelp: ['most expensive']
    },
    {
      id: 'A104', rotated: false, rightWindow: false, passCardCount: 0, title: 'Delivery',
      cardText: ['Reputation award: floor 4'],
      helpText: ['Place one of Lady Pei', 'reputation award of floor 4', 'Do not add or remove any flower tokens'],
      hiddenHelp: ['fewest player tokens', 'Select the window']
    },
    {
      id: 'A105', title: 'Plant', passCardCount: 0, rotated: false, rightWindow: false, cardText: [],
      helpText: ['You do not need to move any flowers or player tokens'],
      hiddenHelp: ['most expensive', 'previously discarded']
    }
  ]
  for (const scenario of scenarios) {
    await showBotTurn(page, scenario)
    const card = page.locator('.actionBox')
    await expect(card.locator('.cardText')).toHaveText(scenario.title)
    await expect(card).not.toContainText('Place these flowers')
    await expect(card).not.toContainText('Place one of')
    for (const text of scenario.cardText) {
      await expect(card).toContainText(text)
    }
    await card.click()
    const dialog = page.locator('.modal.show')
    for (const text of scenario.helpText) {
      await expect(dialog).toContainText(text)
    }
    for (const text of scenario.hiddenHelp) {
      await expect(dialog).not.toContainText(text)
    }
    await dialog.locator('.modal-footer').getByRole('button', { name: 'Close', exact: true }).click()
    await expect(dialog).toHaveCount(0)
  }
})

test('bot window diagrams identify the marker and distinguish flower placement from delivery', async ({ page }) => {
  await startBotGame(page)
  const scenarios = [
    { id: 'A101', rotated: false, rightWindow: true, windowCount: 3, selectedWindow: 2, targetPane: 1, placeFlowers: true },
    { id: 'A104', rotated: false, deliveryWindow: WindowSelection.MIDDLE, windowCount: 3, selectedWindow: 1,
      targetPane: 2, placeFlowers: false }
  ]
  for (const scenario of scenarios) {
    await showBotTurn(page, scenario)
    const card = page.locator('.actionBox')
    const windows = card.locator('.window')
    await expect(windows).toHaveCount(scenario.windowCount)
    await expect(card.locator('.window.inactive')).toHaveCount(scenario.windowCount - 1)
    const selected = windows.nth(scenario.selectedWindow)
    await expect(selected).not.toHaveClass(/inactive/)
    await expect(selected.locator('.window-pane')).toHaveCount(4)
    await expect(selected.locator('.window-pane.target')).toHaveCount(1)
    await expect(selected.locator('.window-pane').nth(scenario.targetPane))
        .toHaveAttribute('aria-label', 'Place Lady Pei\'s player token here')
    await expect(selected.locator('.window-pane.target .player-icon')).toHaveCount(1)
    await expect(selected.locator('.flower-box.target')).toHaveCount(scenario.placeFlowers ? 1 : 0)
    await expect(selected.locator('.flower-pane img')).toHaveCount(scenario.windowCount === 1 ? 5 : 1)
    await expect(card.locator('.result')).not.toContainText('window')
    await expect(card.locator('.result')).toContainText('+6 VP')
  }
})

test('bot window boxes show flowers in the usual order', async ({ page }) => {
  await startBotGame(page)
  await showBotTurn(page, { id: 'A101' })
  await page.evaluate(flowers => {
    const key = '@brdgm/bloomworks-solo-helper.state'
    const persisted = localStorage.getItem(key)
    if (!persisted) {
      throw new Error('Missing persisted game state')
    }
    const state: State = JSON.parse(persisted)
    const bot = state.setup.initialBotPersistence
    if (!bot) {
      throw new Error('Missing initial bot state')
    }
    bot.garden[0].flowers = flowers
    localStorage.setItem(key, JSON.stringify(state))
  }, [Flower.RED, Flower.YELLOW, Flower.BLUE, Flower.YELLOW])
  await page.reload()
  const flowers = page.locator('.actionBox .window:not(.inactive) .flower-pane img')
  await expect(flowers).toHaveCount(4)
  await expect(flowers.nth(0)).toHaveAttribute('alt', 'blue')
  await expect(flowers.nth(1)).toHaveAttribute('alt', 'yellow')
  await expect(flowers.nth(2)).toHaveAttribute('alt', 'yellow')
  await expect(flowers.nth(3)).toHaveAttribute('alt', 'red')
})

test('sidebar shows compact pass progress and deck status', async ({ page }) => {
  await startBotGame(page)
  await showBotTurn(page, { passCardCount: 1 })
  await expect(page.locator('.sidebar .passSpace')).toHaveCount(2)
  await expect(page.locator('.sidebar .passTrack .small')).toHaveText('Pass')
  await expect(page.locator('.sidebar .passSpace.filled')).toHaveCount(2)
  await expect(page.locator('.sidebar .cardStatus svg')).toHaveAttribute('aria-label', 'Cards remaining: 4')
})

test('second PASS action is shown and can be revisited with Back', async ({ page }) => {
  await startBotGame(page)
  await showBotTurn(page, { id: 'A102', passCardCount: 1 })
  await expect(page.locator('.actionBox .cardText')).toHaveText('Window Box')
  await expect(page.getByText('Lady Pei passes after this action.')).toBeVisible()
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page).toHaveURL(/\/turn\/3\/player$/)
  await page.getByRole('link', { name: 'Back' }).click()
  await expect(page.locator('.actionBox .cardText')).toHaveText('Window Box')
  await expect(page.getByText('Lady Pei passes after this action.')).toBeVisible()
})
