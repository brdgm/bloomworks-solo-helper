import { ReputationAwardToken, BotPersistence, WindowState } from '@/store/state'
import CardDeck from '@/services/CardDeck'
import BotGarden from '@/services/BotGarden'
import WindowStates from '@/services/WindowStates'
import Flower from '@/services/enum/Flower'
import getAllEnumValues from '@brdgm/brdgm-commons/src/util/enum/getAllEnumValues'
import mockCardDeck from './mockCardDeck'
import mockBotGarden from './mockBotGarden'

/**
 * Bot persistence. Defaults: empty deck, Pei Priority in flower enum order, empty garden, only the preset 5th floor window.
 */
export default function mockBotPersistence(params?: MockBotPersistenceParams) : BotPersistence {
  return {
    cardDeck: (params?.cardDeck ?? mockCardDeck()).toPersistence(),
    passCardCount: params?.passCardCount ?? 0,
    priority: params?.priority ?? getAllEnumValues(Flower),
    vp: params?.vp ?? 0,
    garden: (params?.garden ?? mockBotGarden()).toPersistence(),
    claimedMilestones: params?.claimedMilestones ?? [],
    windowStates: params?.windowStates ?? WindowStates.new().toPersistence(),
    reputationAwardTokens: params?.reputationAwardTokens ?? []
  }
}

export interface MockBotPersistenceParams {
  cardDeck?: CardDeck
  passCardCount?: number
  priority?: Flower[]
  vp?: number
  garden?: BotGarden
  claimedMilestones?: number[]
  windowStates?: WindowState[]
  reputationAwardTokens?: ReputationAwardToken[]
}
