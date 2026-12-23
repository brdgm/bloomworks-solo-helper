import { test, expect } from './fixtures'
import { startBotGame } from './game-helpers'
import type { State } from '../../src/store/state'
import Player from '../../src/services/enum/Player'
import Action from '../../src/services/enum/Action'

test('reputation award winners determine visible VP and final scoring', async ({ page }) => {
  const statsRequests: string[] = []
  page.on('request', request => {
    if (request.url().startsWith('https://docs.google.com/forms/') && request.url().includes('/formResponse')) {
      statsRequests.push(request.url())
    }
  })
  await startBotGame(page)
  await page.evaluate(({ bot, player, delivery, windowBox, sale }) => {
    const key = '@brdgm/bloomworks-solo-helper.state'
    const persisted = localStorage.getItem(key)
    if (!persisted) {
      throw new Error('Missing persisted game state')
    }
    const state: State = JSON.parse(persisted)
    // Keep the historical starting amount even if job balancing changes in a later release.
    state.setup.startingMoney = 9
    const initialBot = state.setup.initialBotPersistence
    if (!initialBot) {
      throw new Error('Missing initial bot state')
    }
    initialBot.windowStates[0].deliveries = [bot, player]
    initialBot.vp = 31
    const market = initialBot.priority.map(flower => ({ flower, tokens: 6 }))
    state.rounds = [{
      round: 1,
      turns: [
        { round: 1, turn: 1, player: bot, pass: true, market, botPersistence: initialBot, botAction: { action: delivery, vp: 10 } },
        { round: 1, turn: 2, player: bot, market, botPersistence: initialBot, botAction: { action: windowBox, vp: 15 } },
        { round: 1, turn: 3, player: bot, market, botPersistence: initialBot, botAction: { action: sale, vp: 6 } }
      ]
    }]
    localStorage.setItem(key, JSON.stringify(state))
  }, { bot: Player.BOT, player: Player.PLAYER, delivery: Action.DELIVERY, windowBox: Action.WINDOW_BOX, sale: Action.SALE })
  await page.goto('/#/round/1/gameEnd/amounts')
  await page.reload({ waitUntil: 'domcontentloaded' })
  const floor = (number: number) => page.getByRole('row')
      .filter({ has: page.getByRole('rowheader', { name: `Floor ${number}`, exact: true }) })
  const next = page.getByRole('button', { name: 'Next' })

  await expect(next).toBeDisabled()
  await expect(page.locator('input[name^="reputationAwardWonFloor"]:checked')).toHaveCount(0)
  await expect(page.getByLabel('Floor 4: Your VP')).toBeHidden()
  await floor(4).getByLabel('Player', { exact: true }).check()
  await page.getByLabel('Floor 4: Your VP').fill('7')
  await floor(4).getByLabel('Lady Pei', { exact: true }).check()
  await expect(page.getByLabel('Floor 4: Your VP')).toBeHidden()
  await expect(floor(4).locator('td').last()).toHaveText('6')
  await floor(4).getByLabel('Player', { exact: true }).check()
  await expect(page.getByLabel('Floor 4: Your VP')).toHaveValue('7')
  await floor(3).getByLabel('Lady Pei', { exact: true }).check()
  await floor(2).getByLabel('Tied / Nobody').check()
  await expect(next).toBeDisabled()
  await floor(1).getByLabel('Tied / Nobody').check()
  await expect(next).toBeEnabled()
  const statsResponsePromise = page.waitForResponse('https://docs.google.com/forms/**/formResponse')
  await next.click()
  const statsResponse = await statsResponsePromise
  expect(await statsResponse.headerValue('x-test-stats')).toBe('blocked')
  const statsRequest = statsResponse.request()
  const statsForm = await new Response(statsRequest.postData(), {
    headers: { 'content-type': statsRequest.headers()['content-type'] }
  }).formData()
  for (const [field, value] of [
    ['entry.1', 'none'],
    ['entry.2', '7'],
    ['entry.3', '6'],
    ['entry.4', '1'],
    ['entry.5', '1'],
    ['entry.6', '0'],
    ['entry.7', '5'],
    ['entry.8', '1'],
    ['entry.9', '3'],
    ['entry.1599406939', '9'],
    ['entry.11', '25'],
    ['entry.12', '31']
  ]) {
    expect(statsForm.get(field), field).toBe(value)
  }
  expect(statsForm.has('entry.10')).toBe(false)

  const awardScore = page.getByRole('row').filter({
    has: page.getByRole('rowheader', { name: 'Reputation Awards', exact: true })
  })
  await expect(awardScore.locator('td')).toHaveText(['7', '6'])
  expect(statsRequests).toHaveLength(1)
  await page.reload({ waitUntil: 'domcontentloaded' })
  await expect(awardScore.locator('td')).toHaveText(['7', '6'])
  expect(statsRequests).toHaveLength(1)
  await page.getByRole('link', { name: 'Back' }).click()
  await expect(floor(4).getByLabel('Player', { exact: true })).toBeChecked()
  await expect(page.getByLabel('Floor 4: Your VP')).toHaveValue('7')
  await expect(floor(3).getByLabel('Lady Pei', { exact: true })).toBeChecked()
  await expect(floor(2).getByLabel('Tied / Nobody')).toBeChecked()
  await expect(next).toBeEnabled()
  await next.click()
  await expect(awardScore.locator('td')).toHaveText(['7', '6'])
  expect(statsRequests).toHaveLength(1)
})
