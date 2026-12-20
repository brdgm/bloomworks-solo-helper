import { test, expect } from './fixtures'
import { startBotGame } from './game-helpers'
import type { State } from '../../src/store/state'
import Player from '../../src/services/enum/Player'
import WindowSelection from '../../src/services/enum/WindowSelection'
import Job from '../../src/services/enum/Job'

test('delivery windows show blocked panes and pending markers', async ({ page }) => {
  await startBotGame(page)
  await page.evaluate(({ player, botPlayer, left, middle, right, job }) => {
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
    state.setup.job = job
    bot.windowStates[0].deliveries = [botPlayer, player]
    bot.windowStates.push(
      { floor: 1, windowSelection: left, flowers: [bot.priority[0]], deliveries: [player, botPlayer] },
      { floor: 1, windowSelection: middle, flowers: [bot.priority[1]], deliveries: [botPlayer] },
      { floor: 1, windowSelection: right, flowers: [bot.priority[2]], deliveries: [player] }
    )
    localStorage.setItem(key, JSON.stringify(state))
  }, { player: Player.PLAYER, botPlayer: Player.BOT, left: WindowSelection.LEFT,
    middle: WindowSelection.MIDDLE, right: WindowSelection.RIGHT, job: Job.BIKE_MESSENGER })
  await page.goto('/#/round/1/turn/1/player')
  await page.reload()
  await page.getByRole('button', { name: 'Make Delivery' }).click()

  const windows = page.locator('.floor').last().locator('.window-box')
  const middlePanes = windows.nth(1).locator('.window-pane')
  await expect(middlePanes.nth(1)).toHaveAttribute('aria-label', 'Blocked')
  await expect(middlePanes.nth(2)).toHaveAttribute('aria-label', 'Empty')
  await expect(windows.first().getByRole('button', { name: 'Deliver here' })).toHaveCount(0)
  await windows.nth(1).getByRole('button', { name: 'Deliver here' }).click()
  await page.getByRole('button', { name: 'OK' }).click()
  await expect(middlePanes.nth(2)).toHaveAttribute('aria-label', 'Player')
  await page.getByRole('button', { name: 'Cancel', exact: true }).click()
  await page.getByRole('button', { name: 'Make Delivery' }).click()
  await expect(middlePanes.nth(2)).toHaveAttribute('aria-label', 'Empty')
  await windows.nth(1).getByRole('button', { name: 'Deliver here' }).click()
  await page.getByRole('button', { name: 'OK' }).click()
  await page.getByRole('button', { name: 'Done Delivering' }).click()
  await expect(page.locator('h1')).toHaveText('Player: 1')
  await expect(page.locator('.windowLocation')).toHaveText(['Floor 1, middle window'])
  await page.getByRole('button', { name: 'Next' }).click()
  const deliveries = await page.evaluate(middle => {
    const persisted = localStorage.getItem('@brdgm/bloomworks-solo-helper.state')
    if (!persisted) {
      throw new Error('Missing persisted game state')
    }
    const state: State = JSON.parse(persisted)
    return state.rounds[0].turns[0].botPersistence.windowStates
        .find(window => window.floor === 1 && window.windowSelection === middle)?.deliveries
  }, WindowSelection.MIDDLE)
  expect(deliveries).toEqual([Player.BOT, Player.PLAYER])
})

test('delivery rewards are shown before each Bike Messenger delivery is finalized', async ({ page }) => {
  await startBotGame(page)
  await page.evaluate(job => {
    const key = '@brdgm/bloomworks-solo-helper.state'
    const persisted = localStorage.getItem(key)
    if (!persisted) {
      throw new Error('Missing persisted game state')
    }
    const state: State = JSON.parse(persisted)
    state.setup.job = job
    localStorage.setItem(key, JSON.stringify(state))
  }, Job.BIKE_MESSENGER)
  await page.goto('/#/round/1/turn/1/player')
  await page.reload()
  await page.getByRole('button', { name: 'Make Delivery' }).click()

  const floor = page.locator('.floor').filter({ has: page.getByRole('heading', { name: 'Floor 3' }) })
  const window = floor.locator('.window-box').first()
  await window.getByRole('button', { name: 'Deliver here' }).click()
  const dialog = page.locator('.modal.show')
  await dialog.locator('.flower-btn').first().click()
  await dialog.locator('.flower-btn').first().click()
  await dialog.locator('.flower-btn').first().click()
  await dialog.getByRole('button', { name: 'OK' }).click()
  await expect(dialog.locator('li')).toHaveText([
    'Score 12 VP (flowers and windowpane).',
    'Gain 1 expertise for each color:',
    'Gain the optional window bonus.'
  ])
  await expect(dialog.locator('li').nth(1).locator('img')).toHaveCount(1)
  await expect(window.locator('.player-icon')).toHaveCount(1)
  await expect(window.locator('.flowers img')).toHaveCount(3)
  await dialog.getByRole('button', { name: 'OK' }).click()
  await expect(window.locator('.player-icon')).toHaveCount(1)

  await window.getByRole('button', { name: 'Deliver here' }).click()
  await expect(dialog).toContainText('Score 11 VP (flowers and windowpane).')
  await expect(window.locator('.player-icon')).toHaveCount(2)
  await expect(window.getByRole('button', { name: 'Deliver here' })).toHaveCount(0)
  await dialog.getByRole('button', { name: 'OK' }).click()
  await expect(page.locator('h1')).toHaveText('Player: 1')
  await expect(page.locator('.windowLocation')).toHaveText(['Floor 3, left window', 'Floor 3, left window'])
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.locator('h1')).toContainText('Lady Pei')
  const deliveries = await page.evaluate(left => {
    const persisted = localStorage.getItem('@brdgm/bloomworks-solo-helper.state')
    if (!persisted) {
      throw new Error('Missing persisted game state')
    }
    const state: State = JSON.parse(persisted)
    return state.rounds[0].turns[0].botPersistence.windowStates
        .find(window => window.floor === 3 && window.windowSelection === left)?.deliveries
  }, WindowSelection.LEFT)
  expect(deliveries).toEqual([Player.PLAYER, Player.PLAYER])
})

test('a single delivery can be canceled before confirmation and undone with Back', async ({ page }) => {
  await startBotGame(page)
  await page.goto('/#/round/1/turn/1/player')
  await page.reload()
  await page.getByRole('button', { name: 'Make Delivery' }).click()
  const floor = page.locator('.floor').filter({ has: page.getByRole('heading', { name: 'Floor 2' }) })
  const window = floor.locator('.window-box').first()
  await window.getByRole('button', { name: 'Deliver here' }).click()
  await page.locator('.modal.show').getByRole('button', { name: 'Cancel' }).click()
  await expect(window.locator('.player-icon')).toHaveCount(0)
  await window.getByRole('button', { name: 'Deliver here' }).click()
  const dialog = page.locator('.modal.show')
  await dialog.locator('.flower-btn').nth(1).click()
  await dialog.locator('.flower-btn').nth(0).click()
  await dialog.getByRole('button', { name: 'OK' }).click()
  await expect(dialog).toContainText('Score 4 VP (flowers and windowpane).')
  await expect(dialog.locator('li').nth(1).locator('img')).toHaveCount(2)
  await expect(window.locator('.flowers img').nth(0)).toHaveAttribute('alt', 'blue')
  await expect(window.locator('.flowers img').nth(1)).toHaveAttribute('alt', 'orange')
  await dialog.getByRole('button', { name: 'OK' }).click()
  await expect(page.locator('h1')).toHaveText('Player: 1')
  await expect(page.getByText('Delivered to:')).toBeVisible()
  await expect(page.locator('.windowLocation')).toHaveText(['Floor 2, left window'])
  await expect(page.getByText('Click Next to finish your turn.')).toBeVisible()
  await expect(page.locator('.modal-backdrop')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Make Delivery' })).toHaveCount(0)
  const sidebarPrice = page.locator('.sidebar .flowerPrice').first()
  await expect(sidebarPrice).toHaveText('$4$3')
  await page.locator('.sidebar').getByRole('button', { name: 'Adjust' }).click()
  const marketDialog = page.locator('.modal.show')
  await marketDialog.locator('.editRow').first().getByRole('button', { name: 'Buy' }).click()
  await marketDialog.locator('.modal-footer').getByRole('button', { name: 'Close' }).click()
  await expect(sidebarPrice).toHaveText('$5$4')
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.locator('h1')).toContainText('Lady Pei')
  const turn = await page.evaluate(left => {
    const persisted = localStorage.getItem('@brdgm/bloomworks-solo-helper.state')
    if (!persisted) {
      throw new Error('Missing persisted game state')
    }
    const state: State = JSON.parse(persisted)
    const playerTurn = state.rounds[0].turns[0]
    return {
      deliveries: playerTurn.botPersistence.windowStates
          .find(item => item.floor === 2 && item.windowSelection === left)?.deliveries,
      flowers: playerTurn.botPersistence.windowStates
          .find(item => item.floor === 2 && item.windowSelection === left)?.flowers,
      tokens: playerTurn.market[0].tokens
    }
  }, WindowSelection.LEFT)
  expect(turn.deliveries).toEqual([Player.PLAYER])
  expect(turn.flowers).toEqual(['blue', 'orange'])
  expect(turn.tokens).toBe(5)
  await expect(page.locator('.modal-backdrop')).toHaveCount(0)
  await page.getByRole('link', { name: 'Back' }).click()
  await page.getByRole('button', { name: 'Make Delivery' }).click()
  await expect(window.locator('.player-icon')).toHaveCount(0)
})

test('completed fifth-floor delivery identifies the single window', async ({ page }) => {
  await startBotGame(page)
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: 'Make Delivery' }).click()
  const floor = page.locator('.floor').filter({ has: page.getByRole('heading', { name: 'Floor 5' }) })
  await floor.getByRole('button', { name: 'Deliver here' }).click()
  await page.locator('.modal.show').getByRole('button', { name: 'OK' }).click()
  await expect(page.locator('.windowLocation')).toHaveText(['Floor 5'])
})
