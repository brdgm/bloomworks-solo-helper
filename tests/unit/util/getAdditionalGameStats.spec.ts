import { expect } from 'chai'
import getAdditionalGameStats from '@/util/getAdditionalGameStats'
import getEmptyFinalScoringAmount from '@/util/getEmptyFinalScoringAmount'
import WindowStates from '@/services/WindowStates'
import WindowSelection from '@/services/enum/WindowSelection'
import Flower from '@/services/enum/Flower'
import Player from '@/services/enum/Player'

describe('util/getAdditionalGameStats', () => {
  it('calculates track steps, delivered flowers and elapsed minutes', () => {
    const amount = getEmptyFinalScoringAmount()
    amount.playerFloricultureSteps = { [Flower.ORANGE]: 3, [Flower.YELLOW]: 5, [Flower.RED]: 2 }
    const windows = WindowStates.fromPersistence([
      { floor: 3, windowSelection: WindowSelection.LEFT, flowers: [Flower.RED, Flower.RED, Flower.BLUE],
        deliveries: [Player.PLAYER, Player.BOT, Player.PLAYER] },
      { floor: 5, windowSelection: WindowSelection.LEFT, flowers: [Flower.RED, Flower.BLUE, Flower.YELLOW, Flower.PURPLE, Flower.ORANGE],
        deliveries: [Player.BOT, Player.PLAYER] },
      { floor: 1, windowSelection: WindowSelection.LEFT, flowers: [Flower.RED], deliveries: [Player.BOT] }
    ])

    expect(getAdditionalGameStats(amount, windows, 100000, 3670000)).to.eql({
      playerFloricultureStepsOrange: 3,
      playerFloricultureStepsBlue: 0,
      playerFloricultureStepsYellow: 5,
      playerFloricultureStepsPurple: 0,
      playerFloricultureStepsRed: 2,
      playerFloricultureStepsTotal: 10,
      playerFlowersDeliveredTotal: 11,
      gameLengthMin: 60
    })
  })

  it('omits elapsed time for games started before time tracking', () => {
    const stats = getAdditionalGameStats(getEmptyFinalScoringAmount(), WindowStates.new(), undefined, 60000)
    expect(stats.gameLengthMin).to.be.undefined
    expect(stats.playerFlowersDeliveredTotal).to.eq(0)
    expect(stats.playerFloricultureStepsTotal).to.eq(0)
  })
})
