import { BillboardMarker, BotPersistence, WindowState } from '@/store/state'
import CardDeck from '@/services/CardDeck'
import BotGarden from '@/services/BotGarden'
import mockCardDeck from './mockCardDeck'
import mockBotGarden from './mockBotGarden'

export default function mockBotPersistence(params?: MockBotPersistenceParams) : BotPersistence {
  return {
    cardDeck: (params?.cardDeck ?? mockCardDeck()).toPersistence(),
    passCardCount: params?.passCardCount ?? 0,
    garden: (params?.garden ?? mockBotGarden()).toPersistence(),
    claimedMilestones: params?.claimedMilestones ?? [],
    windowStates: params?.windowStates ?? [],
    billboardMarkers: params?.billboardMarkers ?? []
  }
}

export interface MockBotPersistenceParams {
  cardDeck?: CardDeck
  passCardCount?: number
  garden?: BotGarden
  claimedMilestones?: number[]
  windowStates?: WindowState[]
  billboardMarkers?: BillboardMarker[]
}
