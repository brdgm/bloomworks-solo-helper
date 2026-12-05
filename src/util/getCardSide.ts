import { CardSide, DeckCard } from '@/services/Card'

/**
 * Gets the active (readable) side of a card in Lady Pei's deck depending on its orientation.
 */
export default function getCardSide(deckCard: DeckCard) : CardSide {
  return deckCard.rotated ? deckCard.card.rotated : deckCard.card.upright
}
