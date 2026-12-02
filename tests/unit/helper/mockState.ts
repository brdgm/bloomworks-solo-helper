import PlayerColor from '@/services/enum/PlayerColor'
import DifficultyLevel from '@/services/enum/DifficultyLevel'
import Job from '@/services/enum/Job'
import { BotPersistence, FlowerPrice, Round, State } from '@/store/state'
import mockMarketPrices from './mockMarketPrices'
import mockBotPersistence from './mockBotPersistence'

export default function mockState(params?: MockStateParams) : State {
  return {
    language: 'en',
    baseFontSize: 1,
    setup: {
      difficultyLevel: params?.difficultyLevel ?? DifficultyLevel.LEVEL_0,
      job: params?.job,
      playerColor: params?.playerColor ?? PlayerColor.WHITE,
      botColor: params?.botColor ?? PlayerColor.DARK_BLUE,
      initialMarketPrices: mockMarketPrices(params?.initialMarketPrices),
      initialBotPersistence: params?.initialBotPersistence ?? mockBotPersistence()
    },
    rounds: params?.rounds ?? []
  }
}

export interface MockStateParams {
  difficultyLevel?: DifficultyLevel
  job?: Job
  playerColor?: PlayerColor
  botColor?: PlayerColor
  initialMarketPrices?: FlowerPrice[]
  initialBotPersistence?: BotPersistence
  rounds?: Round[]
}
