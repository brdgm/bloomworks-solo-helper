import getWindowPanes from '@/util/getWindowPanes'
import Player from '@/services/enum/Player'
import WindowSelection from '@/services/enum/WindowSelection'
import { expect } from 'chai'

describe('util/getWindowPanes', () => {
  it('maps successive markers around blocked panes for every window column', () => {
    const cases = [
      { selection: WindowSelection.LEFT, blocked: [false, false, true, true], occupied: [0, 1] },
      { selection: WindowSelection.MIDDLE, blocked: [false, true, false, false], occupied: [0, 2] },
      { selection: WindowSelection.RIGHT, blocked: [true, false, false, false], occupied: [1, 2] }
    ]
    for (const { selection, blocked, occupied } of cases) {
      const panes = getWindowPanes(2, selection, [Player.PLAYER, Player.BOT])
      expect(panes.map(pane => pane.blocked), selection).to.eql(blocked)
      expect(panes[occupied[0]].player, selection).to.eq(Player.PLAYER)
      expect(panes[occupied[1]].player, selection).to.eq(Player.BOT)
      expect(panes[occupied[1]].deliveryIndex, selection).to.eq(1)
      expect(panes.filter(pane => pane.blocked).every(pane => pane.player === undefined), selection).to.be.true
    }
  })

  it('keeps all four top-floor panes usable and identifies the last marker', () => {
    const panes = getWindowPanes(5, WindowSelection.LEFT, [Player.PLAYER, Player.BOT, Player.PLAYER, Player.BOT])
    expect(panes.map(pane => pane.blocked)).to.eql([false, false, false, false])
    expect(panes[3]).to.eql({ blocked: false, player: Player.BOT, deliveryIndex: 3 })
  })
})
