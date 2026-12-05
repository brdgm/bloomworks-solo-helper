import { FinalScoringAmount } from '@/store/state'
import WindowStates from '@/services/WindowStates'
import Flower from '@/services/enum/Flower'
import Player from '@/services/enum/Player'
import toNumber from '@brdgm/brdgm-commons/src/util/form/toNumber'

/**
 * Statistics derived from floriculture tracks, deliveries and elapsed game time.
 */
export default function getAdditionalGameStats(
  amount: FinalScoringAmount, windows: WindowStates, gameStartedAt: number|undefined, gameEndedAt: number
) {
  const steps = amount.playerFloricultureSteps
  const playerFloricultureStepsOrange = toNumber(steps[Flower.ORANGE])
  const playerFloricultureStepsBlue = toNumber(steps[Flower.BLUE])
  const playerFloricultureStepsYellow = toNumber(steps[Flower.YELLOW])
  const playerFloricultureStepsPurple = toNumber(steps[Flower.PURPLE])
  const playerFloricultureStepsRed = toNumber(steps[Flower.RED])
  return {
    playerFloricultureStepsOrange,
    playerFloricultureStepsBlue,
    playerFloricultureStepsYellow,
    playerFloricultureStepsPurple,
    playerFloricultureStepsRed,
    playerFloricultureStepsTotal: playerFloricultureStepsOrange + playerFloricultureStepsBlue
        + playerFloricultureStepsYellow + playerFloricultureStepsPurple + playerFloricultureStepsRed,
    playerFlowersDeliveredTotal: windows.windowStates.reduce((sum, window) =>
      sum + window.flowers.length * window.deliveries.filter(player => player === Player.PLAYER).length, 0),
    gameLengthMin: gameStartedAt === undefined ? undefined : Math.round((gameEndedAt - gameStartedAt) / 60000)
  }
}
