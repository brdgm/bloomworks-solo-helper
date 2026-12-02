import CardDeck from '@/services/CardDeck'
import { DeckCardPersistence } from '@/store/state'

/**
 * Card deck with fixed cards. Cards are given as card ID (upright) or with orientation.
 */
export default function mockCardDeck(params?: MockCardDeckParams) : CardDeck {
  return CardDeck.fromPersistence({
    pile: (params?.pile ?? []).map(toDeckCardPersistence),
    discard: (params?.discard ?? []).map(toDeckCardPersistence),
    seed: params?.seed ?? 42
  })
}

function toDeckCardPersistence(card: MockDeckCard) : DeckCardPersistence {
  if (typeof card == 'string') {
    return { id: card, rotated: false }
  }
  return card
}

export type MockDeckCard = string | DeckCardPersistence

export interface MockCardDeckParams {
  pile?: MockDeckCard[]
  discard?: MockDeckCard[]
  seed?: number
}
