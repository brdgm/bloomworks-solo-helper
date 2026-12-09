import { expect, Page } from '@playwright/test'
import type { State } from '../../src/store/state'
import Player from '../../src/services/enum/Player'
import WindowSelection from '../../src/services/enum/WindowSelection'

interface BotTurnSetup {
  id?: string
  rotated?: boolean
  rightWindow?: boolean
  passCardCount?: number
  deliveryWindow?: WindowSelection
}

export async function startBotGame(page: Page) : Promise<void> {
  await page.goto('/')
  await expect(page.locator('h1')).toHaveText('Bloomworks Solo Helper')
  await page.getByRole('link', { name: 'Play Game' }).click()
  await page.getByRole('button', { name: 'Game Setup' }).click()
  await page.locator('.flower-btn').first().click()
  await page.locator('.flower-btn').nth(1).click()
  await page.locator('.flower-btn').nth(2).click()
  await page.getByRole('button', { name: 'Start Game' }).click()
}

export async function showBotTurn(page: Page, {
  id = 'A101', rotated = false, rightWindow = false, passCardCount = 0, deliveryWindow
}: BotTurnSetup = {}) : Promise<void> {
  await page.evaluate(({ setup, player, left, middle }) => {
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
    bot.cardDeck = {
      pile: [
        { id: setup.id, rotated: setup.rotated },
        ...['A105', 'A106', 'A107', 'A108'].map(cardId => ({ id: cardId, rotated: false }))
      ],
      discard: [{ id: 'A101', rotated: false }],
      seed: 42
    }
    bot.passCardCount = setup.passCardCount
    bot.garden[0].flowers = [bot.priority[2]]
    bot.windowStates = bot.windowStates.filter(window => window.floor == 5)
    bot.windowStates[0].deliveries = []
    if (setup.rightWindow) {
      bot.windowStates.push(
        { floor: 1, windowSelection: left, flowers: [bot.priority[0]], deliveries: [player] },
        { floor: 1, windowSelection: middle, flowers: [bot.priority[1]], deliveries: [player] }
      )
    }
    if (setup.deliveryWindow) {
      bot.windowStates.push({
        floor: 1, windowSelection: setup.deliveryWindow, flowers: [bot.priority[2]], deliveries: [player]
      })
    }
    bot.reputationAwardTokens = []
    state.rounds = []
    localStorage.setItem(key, JSON.stringify(state))
  }, { setup: { id, rotated, rightWindow, passCardCount, deliveryWindow },
    player: Player.PLAYER, left: WindowSelection.LEFT, middle: WindowSelection.MIDDLE })
  if (!page.url().endsWith('/#/round/1/turn/2/bot')) {
    await page.goto('/#/round/1/turn/2/bot', { waitUntil: 'domcontentloaded' })
  }
  await page.reload({ waitUntil: 'domcontentloaded' })
  await expect(page.locator('.actionBox .id')).toHaveText(id)
}

/**
 * Clicks "Next" on Lady Pei's screens (incl. milestone screens) until another screen is shown.
 */
export async function finishLadyPeiTurns(page: Page) : Promise<void> {
  for (let i = 0; i < 100; i++) {
    const heading = await page.locator('h1').textContent()
    if (!heading?.startsWith('Lady Pei')) {
      return
    }
    const url = page.url()
    await page.getByRole('button', { name: 'Next' }).click() // NOSONAR: Turns must be completed sequentially.
    await page.waitForURL(newUrl => newUrl.toString() != url) // NOSONAR: Wait for each turn's navigation.
  }
  throw new Error('Lady Pei did not finish her turns')
}
