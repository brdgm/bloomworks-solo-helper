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
    // floor 5: 3 + 1, floor 4: 4
    expect(getWindowPaneVP(windowStates, Player.PLAYER)).to.eq(8)
  })

  it('bot', () => {
    // floor 5: 5 + 0, floor 4: 2 + 1, floor 1: 1
    expect(getWindowPaneVP(windowStates, Player.BOT)).to.eq(9)
  })

  it('no windows', () => {
    expect(getWindowPaneVP([], Player.PLAYER)).to.eq(0)
  })
})
