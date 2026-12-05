import { BotPersistence, MarketColumn, RoundTurn, State } from '@/store/state'
import MarketPrices from '@/services/MarketPrices'
import CardDeck from '@/services/CardDeck'
import BotGarden from '@/services/BotGarden'
import WindowStates from '@/services/WindowStates'
import ReputationAwardTokens from '@/services/ReputationAwardTokens'
import Flower from '@/services/enum/Flower'
import getAllEnumValues from '@brdgm/brdgm-commons/src/util/enum/getAllEnumValues'

/**
 * Gets market and bot persistence at the start of the given turn: from the latest stored turn before it
 * in the same round, otherwise from the last turn of the previous round (with Lady Pei's pass marker back on the
 * start space), otherwise from the initial setup.
 * @param state State
 * @param round Round
 * @param turn Turn (0 = start of round, Infinity = end of round)
 */
export default function getTurnStartPersistence(state: State, round: number, turn: number) : TurnStartPersistence {
  const previousTurn = getPreviousTurn(state, round, turn)
  if (previousTurn) {
    return {
      market: previousTurn.market,
      botPersistence: previousTurn.botPersistence
    }
  }
  const lastTurnPreviousRound = getPreviousRoundLastTurn(state, round)
  if (lastTurnPreviousRound) {
    return {
      market: lastTurnPreviousRound.market,
      botPersistence: { ...lastTurnPreviousRound.botPersistence, passCardCount: 0 }
    }
  }
  const priority = getAllEnumValues(Flower)
  return {
    market: MarketPrices.new().toPersistence(),
    botPersistence: state.setup.initialBotPersistence ?? {
      cardDeck: CardDeck.new(state.setup.difficultyLevel).toPersistence(),
      passCardCount: 0,
      priority,
      vp: 0,
      garden: BotGarden.new([]).toPersistence(),
      claimedMilestones: [],
      windowStates: WindowStates.new().toPersistence(),
      reputationAwardTokens: ReputationAwardTokens.new().toPersistence()
    }
  }
}

function getPreviousTurn(state: State, round: number, turn: number) : RoundTurn|undefined {
  return state.rounds.find(item => item.round == round)?.turns
    .filter(item => item.turn < turn)
    .toSorted((a, b) => b.turn - a.turn)[0]
}

function getPreviousRoundLastTurn(state: State, round: number) : RoundTurn|undefined {
  for (let previousRound = round - 1; previousRound > 0; previousRound--) {
    const lastTurn = getPreviousTurn(state, previousRound, Infinity)
    if (lastTurn) {
      return lastTurn
    }
  }
  return undefined
}

export interface TurnStartPersistence {
  market: MarketColumn[]
  botPersistence: BotPersistence
}
