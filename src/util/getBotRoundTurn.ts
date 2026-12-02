import Player from '@/services/enum/Player'
import { RoundTurn } from '@/store/state'
import NavigationState from './NavigationState'

/**
 * Builds the round turn data to store after Lady Pei's turn.
 */
export default function getBotRoundTurn(navigationState: NavigationState) : RoundTurn {
  const { round, turn, botPass, botMilestone } = navigationState
  const roundTurn : RoundTurn = {
    round,
    turn,
    player: Player.BOT,
    marketPrices: navigationState.marketPrices.toPersistence(),
    botPersistence: navigationState.botPersistence.toPersistence()
  }
  if (botPass) {
    roundTurn.pass = true
  }
  if (botMilestone) {
    roundTurn.botMilestone = botMilestone
  }
  return roundTurn
}
