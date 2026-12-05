import { test, expect, Page } from '@playwright/test'
import type { State } from '../../src/store/state'
import Player from '../../src/services/enum/Player'
import WindowSelection from '../../src/services/enum/WindowSelection'
import Job from '../../src/services/enum/Job'

test.beforeEach(async ({ context }) => {
  await context.route('https://docs.google.com/forms/**', route => route.fulfill({
    status: 200,
    headers: { 'x-smoke-test-stats': 'blocked' }
  }))
})

interface BotTurnSetup {
  id?: string
  rotated?: boolean
  rightWindow?: boolean
  passCardCount?: number
  deliveryWindow?: WindowSelection
}

async function startBotGame(page: Page) : Promise<void> {
  await page.goto('/')
  await page.getByRole('link', { name: 'Play Game' }).click()
  await page.getByRole('button', { name: 'Game Setup' }).click()
  await page.locator('.flower-btn').first().click()
  await page.locator('.flower-btn').nth(1).click()
  await page.locator('.flower-btn').nth(2).click()
  await page.getByRole('button', { name: 'Start Game' }).click()
}

async function showBotTurn(page: Page, {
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
        ...['A105', 'A106', 'A107', 'A108'].map(id => ({ id, rotated: false }))
      ],
      discard: [{ id: 'A114', rotated: true }],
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
  await page.goto('/#/round/1/turn/2/bot')
  await page.reload()
  await expect(page.locator('.actionBox .id')).toHaveText(id)
}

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
  const gameStartedAt = await page.evaluate(() => {
    const persisted = localStorage.getItem('@brdgm/bloomworks-solo-helper.state')
    if (!persisted) {
      throw new Error('Missing persisted game state')
    }
    return (JSON.parse(persisted) as State).gameStartedAt
  })
  expect(typeof gameStartedAt).toBe('number')

  // 12 seasons
  await playToGameEnd(page)
  await expect(page).toHaveURL(/\/round\/12\/gameEnd\/amounts$/)

  // end of game scoring
  await page.getByLabel('Score Track VP: Player').fill('50')
  for (const floor of [1, 2, 3, 4]) {
    const row = page.getByRole('row').filter({ has: page.getByRole('rowheader', { name: `Floor ${floor}`, exact: true }) })
    await row.getByLabel('Tied / Nobody').check()
  }
  const statsResponsePromise = page.waitForResponse('https://docs.google.com/forms/**/formResponse')
  await page.getByRole('button', { name: 'Next' }).click()
  const statsResponse = await statsResponsePromise
  expect(await statsResponse.headerValue('x-smoke-test-stats')).toBe('blocked')
  await expect(page.locator('h1')).toHaveText('End of Game')
  await expect(page.getByText('Difficulty Level: 1', { exact: true })).toBeVisible()
  await expect(page.locator('tfoot td').first()).toHaveText('50')

  // end game
  await page.getByRole('button', { name: 'End Game' }).click()
  await page.locator('#endGameModal').getByRole('button', { name: 'End Game' }).click()
  await expect(page.locator('h1')).toHaveText('Bloomworks Solo Helper')
  const persistedAfterReset = await page.evaluate(() => {
    const persisted = localStorage.getItem('@brdgm/bloomworks-solo-helper.state')
    if (!persisted) {
      throw new Error('Missing persisted game state')
    }
    return (JSON.parse(persisted) as State).gameStartedAt
  })
  expect(persistedAfterReset).toBeUndefined()
})

test('reputation award winners determine visible VP and final scoring', async ({ page }) => {
  await startBotGame(page)
  await page.goto('/#/round/1/gameEnd/amounts')
  await page.reload()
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
  await expect(floor(4).locator('td').last()).toHaveText('12')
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
  expect(await statsResponse.headerValue('x-smoke-test-stats')).toBe('blocked')
  const statsRequest = statsResponse.request()
  const statsForm = await new Response(statsRequest.postData(), {
    headers: { 'content-type': statsRequest.headers()['content-type'] }
  }).formData()
  for (const [field, value] of [
    ['entry.201292014', 'none'],
    ['entry.1318739641', '7'],
    ['entry.1349006741', '12'],
    ['entry.1128643750', '1'],
    ['entry.1229474373', '1'],
    ['entry.576715559', '0'],
    ['entry.689694239', '0'],
    ['entry.1729333413', '0']
  ]) {
    expect(statsForm.get(field), field).toBe(value)
  }

  const awardScore = page.getByRole('row').filter({
    has: page.getByRole('rowheader', { name: 'Reputation Awards', exact: true })
  })
  await expect(awardScore.locator('td')).toHaveText(['7', '12'])
  await page.getByRole('link', { name: 'Back' }).click()
  await expect(floor(4).getByLabel('Player', { exact: true })).toBeChecked()
  await expect(page.getByLabel('Floor 4: Your VP')).toHaveValue('7')
  await expect(floor(3).getByLabel('Lady Pei', { exact: true })).toBeChecked()
  await expect(floor(2).getByLabel('Tied / Nobody')).toBeChecked()
  await expect(next).toBeEnabled()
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
  await expect(page.getByText(/Score \d+ VP \(flowers and windowpane\)\./)).toBeVisible()
  await page.getByRole('button', { name: 'OK' }).click()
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

  const top = page.locator('.floor').first().locator('.window-box')
  const windows = page.locator('.floor').last().locator('.window-box')
  const labels = (index: number) => windows.nth(index).locator('.window-pane')
  await expect(top.locator('.window-pane.blocked')).toHaveCount(0)
  await expect(top.locator('.window-pane')).toHaveCount(4)
  for (const [index, label] of ['Lady Pei', 'Player', 'Empty', 'Empty'].entries()) {
    await expect(top.locator('.window-pane').nth(index)).toHaveAttribute('aria-label', label)
  }
  for (const [index, expected] of [
    [0, ['Player', 'Lady Pei', 'Blocked', 'Blocked']],
    [1, ['Lady Pei', 'Blocked', 'Empty', 'Empty']],
    [2, ['Blocked', 'Player', 'Empty', 'Empty']]
  ] as const) {
    await expect(labels(index)).toHaveCount(4)
    for (let pane = 0; pane < 4; pane++) {
      await expect(labels(index).nth(pane)).toHaveAttribute('aria-label', expected[pane])
    }
  }
  await expect(windows.first().getByRole('button', { name: 'Deliver here' })).toHaveCount(0)
  await windows.nth(1).getByRole('button', { name: 'Deliver here' }).click()
  await page.getByRole('button', { name: 'OK' }).click()
  await expect(labels(1).nth(2)).toHaveAttribute('aria-label', 'Player')
  await page.getByRole('button', { name: 'Cancel', exact: true }).click()
  await page.getByRole('button', { name: 'Make Delivery' }).click()
  await expect(labels(1).nth(2)).toHaveAttribute('aria-label', 'Empty')
  await windows.nth(1).getByRole('button', { name: 'Deliver here' }).click()
  await page.getByRole('button', { name: 'OK' }).click()
  await page.getByRole('button', { name: 'Finish Turn' }).click()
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

test('delivery rewards use the actual unblocked windowpane', async ({ page }) => {
  await startBotGame(page)
  await page.evaluate(({ middle, right, botPlayer, job }) => {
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
    const flowers = Array.from({ length: 4 }, () => bot.priority[0])
    bot.windowStates.push(
      { floor: 4, windowSelection: middle, flowers, deliveries: [botPlayer] },
      { floor: 4, windowSelection: right, flowers, deliveries: [] }
    )
    localStorage.setItem(key, JSON.stringify(state))
  }, { middle: WindowSelection.MIDDLE, right: WindowSelection.RIGHT, botPlayer: Player.BOT, job: Job.BIKE_MESSENGER })
  await page.goto('/#/round/1/turn/1/player')
  await page.reload()
  await page.getByRole('button', { name: 'Make Delivery' }).click()
  const floor = page.locator('.floor').filter({ has: page.getByRole('heading', { name: 'Floor 4' }) })
  const windows = floor.locator('.window-box')
  await windows.nth(1).getByRole('button', { name: 'Deliver here' }).click()
  const dialog = page.locator('.modal.show')
  await expect(dialog).toContainText('Score 17 VP (flowers and windowpane).')
  await expect(windows.nth(1).locator('.window-pane').nth(2)).toHaveAttribute('aria-label', 'Player')
  await dialog.getByRole('button', { name: 'OK' }).click()
  await windows.nth(2).getByRole('button', { name: 'Deliver here' }).click()
  await expect(dialog).toContainText('Score 18 VP (flowers and windowpane).')
  await expect(windows.nth(2).locator('.window-pane').nth(1)).toHaveAttribute('aria-label', 'Player')
  await dialog.getByRole('button', { name: 'OK' }).click()
  await expect(page.locator('h1')).toContainText('Lady Pei')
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
  await dialog.locator('.flower-btn').nth(0).click()
  await dialog.locator('.flower-btn').nth(1).click()
  await dialog.getByRole('button', { name: 'OK' }).click()
  await expect(dialog).toContainText('Score 4 VP (flowers and windowpane).')
  await expect(dialog.locator('li').nth(1).locator('img')).toHaveCount(2)
  await dialog.getByRole('button', { name: 'OK' }).click()
  await expect(page.locator('h1')).toContainText('Lady Pei')
  await expect(page.locator('.modal-backdrop')).toHaveCount(0)
  await page.getByRole('link', { name: 'Back' }).click()
  await page.getByRole('button', { name: 'Make Delivery' }).click()
  await expect(window.locator('.player-icon')).toHaveCount(0)
})

test('resolved bot actions show compact results and execution-only help', async ({ page }) => {
  test.setTimeout(60_000)
  await startBotGame(page)

  const scenarios = [
    {
      id: 'A101', rotated: false, rightWindow: false, passCardCount: 0, title: 'Window Box',
      cardText: ['Floor 1'],
      helpText: ['Place these flowers from the supply', 'top left'],
      hiddenHelp: ['most expensive']
    },
    {
      id: 'A101', rotated: false, rightWindow: true, passCardCount: 0, title: 'Window Box',
      cardText: ['Floor 1'],
      helpText: ['Place these flowers from the supply', 'top right'],
      hiddenHelp: ['most expensive']
    },
    {
      id: 'A501', rotated: true, rightWindow: false, passCardCount: 0, title: 'Delivery',
      cardText: ['Reputation award: floor 4'],
      helpText: ['Place one of Lady Pei', 'reputation award of floor 4', 'Do not add or remove any flower tokens'],
      hiddenHelp: ['fewest player tokens', 'Select the window']
    },
    ...[
      { id: 'A105', title: 'Plant', passCardCount: 0 },
      { id: 'A109', title: 'Sale', passCardCount: 0 },
      { id: 'A110', title: 'Price Hike', passCardCount: 0 },
      { id: 'A114', title: 'No Action', passCardCount: 0 },
      { id: 'A401', title: 'Tempus Fugit', passCardCount: 0 },
      { id: 'A101', title: 'Passing', passCardCount: 2 }
    ].map(scenario => ({
      ...scenario, rotated: false, rightWindow: false, cardText: [],
      helpText: ['You do not need to move any flowers or player tokens'],
      hiddenHelp: ['most expensive', 'previously discarded']
    }))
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
    { id: 'A101', rotated: false, rightWindow: false, windowCount: 3, selectedWindow: 0, targetPane: 0, placeFlowers: true },
    { id: 'A101', rotated: false, rightWindow: true, windowCount: 3, selectedWindow: 2, targetPane: 1, placeFlowers: true },
    ...[WindowSelection.LEFT, WindowSelection.MIDDLE, WindowSelection.RIGHT].map((deliveryWindow, index) => ({
      id: 'A104', rotated: true, deliveryWindow, windowCount: 3, selectedWindow: index,
      targetPane: index === 0 ? 1 : 2, placeFlowers: false
    })),
    { id: 'A501', rotated: true, windowCount: 1, selectedWindow: 0, targetPane: 0, placeFlowers: false }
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
    await expect(card.locator('.result')).toContainText('+5 VP')
  }
})

test('sidebar shows compact pass progress and deck status', async ({ page }) => {
  await startBotGame(page)
  await showBotTurn(page, { passCardCount: 2 })
  await expect(page.locator('.sidebar .passSpace')).toHaveCount(3)
  await expect(page.locator('.sidebar .passTrack .small')).toHaveText('Pass')
  await expect(page.locator('.sidebar .passSpace.filled')).toHaveCount(3)
  await expect(page.locator('.sidebar .cardStatus svg')).toHaveAttribute('aria-label', 'Cards remaining: 4')
})
