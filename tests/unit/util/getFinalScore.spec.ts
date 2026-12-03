import getFinalScore from '@/util/getFinalScore'
import Flower from '@/services/enum/Flower'
import Player from '@/services/enum/Player'
import { expect } from 'chai'

describe('util/getFinalScore', () => {
  it('empty amounts', () => {
    const result = getFinalScore({ milestonesVP: [], playerBillboardVP: [], billboardsWon: [], playerFloricultureSteps: {} },
        { scoreTrackVP: 0, largeExtensions: 0, smallExtensions: 0 })

    const empty = { scoreTrack: 0, milestones: 0, billboards: 0, floriculture: 0, extensions: 0, leftoverResources: 0, total: 0 }
    expect(result).to.eql({ player: empty, bot: empty })
  })

  it('player and Lady Pei scoring', () => {
    const result = getFinalScore({
      playerScoreTrackVP: 80,
      milestonesVP: [12, 9],
      playerBillboardVP: [10, 22, 14, 8],
      billboardsWon: [Player.PLAYER, Player.PLAYER, Player.BOT, undefined],
      playerFloricultureSteps: { [Flower.ORANGE]: 11, [Flower.RED]: 4, [Flower.BLUE]: 3 },
      playerGardenExtensionsLarge: 2,
      playerGardenExtensionsSmall: 1,
      playerBoosts: 3,
      playerLeftoverMoney: 14
    }, { scoreTrackVP: 95, largeExtensions: 3, smallExtensions: 2 })

    expect(result.player).to.eql({
      scoreTrack: 80,
      milestones: 12,
      // floor 2 capped at 18, floor 3 won by Lady Pei, floor 4 tied
      billboards: 10 + 18,
      // orange: step 10 reached (10 VP), red: step 4 (6 VP), blue: below first threshold
      floriculture: 10 + 6,
      extensions: 2 * 2 + 1,
      // 3 boosts + 2 x $5
      leftoverResources: 3 + 2,
      total: 80 + 12 + 28 + 16 + 5 + 5
    })
    expect(result.bot).to.eql({
      scoreTrack: 95,
      milestones: 9,
      billboards: 12,
      floriculture: 0,
      extensions: 3 * 2 + 2,
      leftoverResources: 0,
      total: 95 + 9 + 12 + 8
    })
  })
})
