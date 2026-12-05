import { test, expect, Page } from '@playwright/test'
import type { State } from '../../src/store/state'
import Player from '../../src/services/enum/Player'
import WindowSelection from '../../src/services/enum/WindowSelection'
import Job from '../../src/services/enum/Job'

interface BotTurnSetup {
  id?: string
  rotated?: boolean
  rightWindow?: boolean
  passCardCount?: number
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
  id = 'AS01', rotated = false, rightWindow = false, passCardCount = 0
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
        ...['AS05', 'AS06', 'AS07', 'AS08'].map(id => ({ id, rotated: false }))
      ],
      discard: [{ id: 'AS14', rotated: true }],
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
    bot.billboardMarkers = []
    state.rounds = []
    localStorage.setItem(key, JSON.stringify(state))
  }, { setup: { id, rotated, rightWindow, passCardCount },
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
  await page.route('https://docs.google.com/forms/**/formResponse', route => route.fulfill({ status: 200 }))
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
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.locator('h1')).toHaveText('End of Game')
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
  await page.setViewportSize({ width: 320, height: 800 })
  const paneBounds = await top.locator('.window-pane').evaluateAll(elements => elements.map(element => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return { x, y, width, height }
  }))
  expect(paneBounds[0].width).toBe(paneBounds[0].height)
  expect(paneBounds[0].y).toBe(paneBounds[1].y)
  expect(paneBounds[2].y).toBe(paneBounds[3].y)
  expect(paneBounds[0].x).toBe(paneBounds[2].x)
  expect(paneBounds[1].x).toBe(paneBounds[3].x)
  expect(paneBounds[1].x).toBeGreaterThan(paneBounds[0].x)
  expect(paneBounds[2].y).toBeGreaterThan(paneBounds[0].y)
  await expect(windows.first().getByRole('button', { name: 'Deliver here' })).toHaveCount(0)
  await windows.nth(1).getByRole('button', { name: 'Deliver here' }).click()
  await expect(labels(1).nth(2)).toHaveAttribute('aria-label', 'Player')
  await page.getByRole('button', { name: 'Cancel', exact: true }).click()
  await page.getByRole('button', { name: 'Make Delivery' }).click()
  await expect(labels(1).nth(2)).toHaveAttribute('aria-label', 'Empty')
  await windows.nth(1).getByRole('button', { name: 'Deliver here' }).click()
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

test('resolved bot actions show compact results and execution-only help', async ({ page }) => {
  test.setTimeout(60_000)
  await startBotGame(page)

  const scenarios = [
    {
      id: 'AS01', rotated: false, rightWindow: false, passCardCount: 0, title: 'Window Box',
      cardText: ['Token: top left'],
      helpText: ['Place these flowers from the supply', 'top left'],
      hiddenHelp: ['most expensive']
    },
    {
      id: 'AS01', rotated: false, rightWindow: true, passCardCount: 0, title: 'Window Box',
      cardText: ['Token: top right'],
      helpText: ['Place these flowers from the supply', 'top right'],
      hiddenHelp: ['most expensive']
    },
    {
      id: 'A401', rotated: true, rightWindow: false, passCardCount: 0, title: 'Delivery',
      cardText: ['Billboard: floor 4'],
      helpText: ['Place one of Lady Pei', 'billboard of floor 4', 'Do not add or remove any flower tokens'],
      hiddenHelp: ['fewest player markers', 'Select the window']
    },
    ...[
      { id: 'AS05', title: 'Plant', passCardCount: 0 },
      { id: 'AS09', title: 'Sale', passCardCount: 0 },
      { id: 'AS10', title: 'Price Hike', passCardCount: 0 },
      { id: 'AS14', title: 'No Action', passCardCount: 0 },
      { id: 'A301', title: 'Tempus Fugit', passCardCount: 0 },
      { id: 'AS01', title: 'Passing', passCardCount: 2 }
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
    await expect(card.locator('.banner')).toHaveCount(0)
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

test('bot action tiles shrink beside the sidebar on narrow screens', async ({ page }) => {
  await startBotGame(page)
  await showBotTurn(page)
  for (const width of [320, 375, 600, 601, 1280]) {
    await page.setViewportSize({ width, height: 800 })
    const cardBounds = await page.locator('.actionBox').evaluate(element => {
      const { right, top } = element.getBoundingClientRect()
      return { right, top }
    })
    const sidebarBounds = await page.locator('.sidebar').evaluate(element => {
      const { left, bottom } = element.getBoundingClientRect()
      return { left, bottom }
    })
    expect(cardBounds.right, `Tile at ${width}px`).toBeLessThanOrEqual(sidebarBounds.left)
    expect(cardBounds.top, `Tile at ${width}px`).toBeLessThan(sidebarBounds.bottom)
  }
})

test('sidebar shows compact pass progress and deck status', async ({ page }) => {
  await startBotGame(page)
  await showBotTurn(page, { passCardCount: 2 })
  await expect(page.locator('.sidebar .passSpace')).toHaveCount(3)
  await expect(page.locator('.sidebar .passTrack .small')).toHaveText('Pass')
  await expect(page.locator('.sidebar .passSpace.filled')).toHaveCount(3)
  await expect(page.locator('.sidebar .peiCardCompact')).toHaveCount(0)
  await expect(page.locator('.sidebar')).not.toContainText('Discard Pile')
  await page.setViewportSize({ width: 375, height: 800 })
  const trackRight = await page.locator('.sidebar .passTrack').evaluate(element => element.getBoundingClientRect().right)
  const deckBounds = await page.locator('.sidebar .cardStatus svg').evaluate(element => {
    const { left, right } = element.getBoundingClientRect()
    return { left, right }
  })
  const statusRight = await page.locator('.sidebar .cardStatus').evaluate(element => element.getBoundingClientRect().right)
  expect(trackRight).toBeLessThanOrEqual(deckBounds.left)
  expect(deckBounds.right).toBeLessThanOrEqual(statusRight)
})

test('sidebar keeps name and VP separated, including longer labels', async ({ page }) => {
  await startBotGame(page)
  await showBotTurn(page)
  for (const width of [320, 375, 600, 601, 1280]) {
    await page.setViewportSize({ width, height: 800 })
    const nameBounds = await page.locator('.botTitle .fw-bold').evaluate(element => {
      const { right, bottom } = element.getBoundingClientRect()
      return { right, bottom }
    })
    const vpBounds = await page.locator('.botTitle .vp').evaluate(element => {
      const { left, top } = element.getBoundingClientRect()
      return { left, top }
    })
    expect(Math.max(vpBounds.left - nameBounds.right, vpBounds.top - nameBounds.bottom),
      `Name/VP spacing at ${width}px`).toBeGreaterThan(0)
  }

  await page.setViewportSize({ width: 320, height: 800 })
  await page.locator('.botTitle .fw-bold').evaluate(element => {
    element.textContent = 'Lady Pei the Florist'
  })
  await page.locator('.botTitle .vp').evaluate(element => {
    element.textContent = '1234 VP'
  })
  const nameBounds = await page.locator('.botTitle .fw-bold').evaluate(element => {
    const { right, bottom } = element.getBoundingClientRect()
    return { right, bottom }
  })
  const vpBounds = await page.locator('.botTitle .vp').evaluate(element => {
    const { right, top } = element.getBoundingClientRect()
    return { right, top }
  })
  const titleRight = await page.locator('.botTitle').evaluate(element => element.getBoundingClientRect().right)
  expect(vpBounds.top).toBeGreaterThan(nameBounds.bottom)
  expect(nameBounds.right).toBeLessThanOrEqual(titleRight + 0.01)
  expect(vpBounds.right).toBeLessThanOrEqual(titleRight + 0.01)
})
