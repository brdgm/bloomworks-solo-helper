import getWindowPaneVP from '@/util/getWindowPaneVP'
import Player from '@/services/enum/Player'
import Flower from '@/services/enum/Flower'
import WindowSelection from '@/services/enum/WindowSelection'
import { WindowState } from '@/store/state'
import { expect } from 'chai'

describe('util/getWindowPaneVP', () => {
  const windowStates : WindowState[] = [
    { floor: 5, windowSelection: WindowSelection.LEFT, flowers: [Flower.RED],
        deliveries: [Player.BOT, Player.PLAYER, Player.PLAYER, Player.BOT] },
    { floor: 4, windowSelection: WindowSelection.RIGHT, flowers: [Flower.RED],
        deliveries: [Player.PLAYER, Player.BOT, Player.BOT] },
    { floor: 1, windowSelection: WindowSelection.LEFT, flowers: [Flower.RED],
        deliveries: [Player.BOT] }
  ]

  it('player', () => {
    // floor 5: 3 + 1, floor 4: 2
    expect(getWindowPaneVP(windowStates, Player.PLAYER)).to.eq(6)
  })

  it('bot', () => {
    // floor 5: 5 + 0, floor 4: 1 + 0, floor 1: 1
    expect(getWindowPaneVP(windowStates, Player.BOT)).to.eq(7)
  })

  it('scores the occupied physical panes around blocked spaces', () => {
    const cases = [
      { floor: 1, selection: WindowSelection.LEFT, expected: [1, 0] },
      { floor: 1, selection: WindowSelection.MIDDLE, expected: [1, 0, 0] },
      { floor: 1, selection: WindowSelection.RIGHT, expected: [0, 0, 0] },
      { floor: 2, selection: WindowSelection.LEFT, expected: [2, 1] },
      { floor: 2, selection: WindowSelection.MIDDLE, expected: [2, 0, 0] },
      { floor: 2, selection: WindowSelection.RIGHT, expected: [1, 0, 0] },
      { floor: 3, selection: WindowSelection.LEFT, expected: [3, 2] },
      { floor: 3, selection: WindowSelection.MIDDLE, expected: [3, 0, 0] },
      { floor: 3, selection: WindowSelection.RIGHT, expected: [2, 0, 0] },
      { floor: 4, selection: WindowSelection.LEFT, expected: [4, 2] },
      { floor: 4, selection: WindowSelection.MIDDLE, expected: [4, 1, 0] },
      { floor: 4, selection: WindowSelection.RIGHT, expected: [2, 1, 0] },
      { floor: 5, selection: WindowSelection.LEFT, expected: [5, 3, 1, 0] }
    ]
    for (const { floor, selection, expected } of cases) {
      for (const [index, vp] of expected.entries()) {
        const deliveries = Array.from({ length: index + 1 }, (_, i) => i === index ? Player.PLAYER : Player.BOT)
        const windowState : WindowState = { floor, windowSelection: selection, flowers: [], deliveries }
        expect(getWindowPaneVP([windowState], Player.PLAYER), `floor ${floor}, ${selection}, delivery ${index + 1}`).to.eq(vp)
      }
    }
  })

  it('no windows', () => {
    expect(getWindowPaneVP([], Player.PLAYER)).to.eq(0)
  })
})
