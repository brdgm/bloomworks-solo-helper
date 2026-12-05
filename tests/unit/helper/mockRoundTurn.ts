import Player from '@/services/enum/Player'
import { BotMilestoneClaim, BotPersistence, RoundTurn } from '@/store/state'
import mockMarket, { MockMarketParams } from './mockMarket'
import mockBotPersistence from './mockBotPersistence'

export default function mockRoundTurn(params?: MockRoundTurnParams) : RoundTurn {
  return {
    round: params?.round ?? 1,
    turn: params?.turn ?? 1,
    player: params?.player ?? Player.PLAYER,
    pass: params?.pass,
    market: mockMarket(params?.market),
    botPersistence: params?.botPersistence ?? mockBotPersistence(),
    botMilestone: params?.botMilestone
  }
}

export interface MockRoundTurnParams {
  round?: number
  turn?: number
  player?: Player
  pass?: boolean
  market?: MockMarketParams
  botPersistence?: BotPersistence
  botMilestone?: BotMilestoneClaim
}
