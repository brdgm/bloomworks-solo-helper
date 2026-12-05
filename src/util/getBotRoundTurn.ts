import Player from '@/services/enum/Player'
import { RoundTurn } from '@/store/state'
import NavigationState from './NavigationState'

/**
 * Builds the round turn data to store after Lady Pei's turn.
 */
export default function getBotRoundTurn(navigationState: NavigationState) : RoundTurn {
  const { round, turn, botPass, botMilestone, botAction } = navigationState
  const roundTurn : RoundTurn = {
    round,
    turn,
    player: Player.BOT,
    market: navigationState.marketPrices.toPersistence(),
    botPersistence: navigationState.botPersistence.toPersistence()
  }
  if (botPass) {
    roundTurn.pass = true
  }
  if (botMilestone) {
    roundTurn.botMilestone = botMilestone
  }
  if (botAction) {
    roundTurn.botAction = { action: botAction.action, vp: botAction.vp }
  }
  return roundTurn
}
