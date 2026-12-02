import Player from '@/services/enum/Player'
import { BotMilestoneClaim, BotPersistence, FlowerPrice, RoundTurn } from '@/store/state'
import mockMarketPrices from './mockMarketPrices'
import mockBotPersistence from './mockBotPersistence'

export default function mockRoundTurn(params?: MockRoundTurnParams) : RoundTurn {
  return {
    round: params?.round ?? 1,
    turn: params?.turn ?? 1,
    player: params?.player ?? Player.PLAYER,
    pass: params?.pass,
    marketPrices: mockMarketPrices(params?.marketPrices),
    botPersistence: params?.botPersistence ?? mockBotPersistence(),
    botMilestone: params?.botMilestone
  }
}

export interface MockRoundTurnParams {
  round?: number
  turn?: number
  player?: Player
  pass?: boolean
  marketPrices?: FlowerPrice[]
  botPersistence?: BotPersistence
  botMilestone?: BotMilestoneClaim
}
