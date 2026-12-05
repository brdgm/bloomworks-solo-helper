import { random, shuffle } from 'lodash'
import { ref } from 'vue'
import { DeckCard } from './Card'
import Cards from './Cards'
import DifficultyLevel from './enum/DifficultyLevel'
import { CardDeckPersistence, DeckCardPersistence } from '@/store/state'
import getCardSide from '@/util/getCardSide'
import shuffleSeeded from '@/util/shuffleSeeded'

const MAX_FLOOR = 5
const DEFAULT_FLOOR = 1
const ROTATE_ON_RESHUFFLE_COUNT = 2

/**
 * Manages Lady Pei's card deck: pile, active card and discard pile, each card with its orientation.
 * The first card of pile and discard is the top card.
 */
export default class CardDeck {

  private readonly _pile
  private readonly _discard
  private readonly _activeCard
  private readonly _seed

  private constructor(pile : DeckCard[], discard : DeckCard[], seed : number) {
    this._pile = ref(pile)
    this._discard = ref(discard)
    this._activeCard = ref<DeckCard>()
    this._seed = ref(seed)
  }

  public get pile() : readonly DeckCard[] {
    return this._pile.value
  }

  public get discard() : readonly DeckCard[] {
    return this._discard.value
  }

  /**
   * Card currently drawn (in the Active Card space), not yet discarded.
   */
  public get activeCard() : DeckCard|undefined {
    return this._activeCard.value
  }

  /**
   * Draws the top card of the pile as active card.
   * If the pile is empty, Lady Pei runs out of cards first (rotate 2 cards, shuffle the discard pile).
   * @returns Floor for the milestone claim if Lady Pei ran out of cards, otherwise undefined
   */
  public draw() : number|undefined {
    if (this._activeCard.value) {
      throw new Error('Active card is not discarded yet.')
    }
    const reshuffleFloor = this.reshuffleIfPileEmpty()
    const card = this._pile.value.shift()
    if (!card) {
      throw new Error('No cards left to draw.')
    }
    this._activeCard.value = card
    return reshuffleFloor
  }

  /**
   * Puts the active card on top of the discard pile.
   * @param rotate Rotate the card by 180 degrees before discarding (temporary card that was played)
   */
  public discardActiveCard(rotate: boolean) : void {
    const card = this._activeCard.value
    if (!card) {
      throw new Error('No active card.')
    }
    this._discard.value.unshift({ card: card.card, rotated: rotate ? !card.rotated : card.rotated })
    this._activeCard.value = undefined
  }

  /**
   * Discards the next cards from the pile without playing them (keeping their orientation), e.g. for Tempus Fugit.
   * If the pile runs empty, Lady Pei runs out of cards (rotate 2 cards, shuffle the discard pile) and discarding continues.
   * @param count Number of cards to discard
   * @returns Floor for the milestone claim if Lady Pei ran out of cards, otherwise undefined
   */
  public discardFromPile(count: number) : number|undefined {
    let reshuffleFloor : number|undefined
    for (let i = 0; i < count; i++) {
      reshuffleFloor = this.reshuffleIfPileEmpty() ?? reshuffleFloor
      const card = this._pile.value.shift()
      if (!card) {
        return reshuffleFloor
      }
      this._discard.value.unshift(card)
    }
    return reshuffleFloor
  }

  /**
   * Gets the floor for ? (floor of the card on top of the discard pile) or ?+1 (that floor +1, max 5).
   * If the discard pile is empty (or the card has no floor printed), floor 1 is used.
   * @param plusOne true for ?+1
   */
  public getFloorFromDiscard(plusOne: boolean) : number {
    const floor = this.getTopDiscardFloor()
    if (floor === undefined) {
      return DEFAULT_FLOOR
    }
    return plusOne ? Math.min(floor + 1, MAX_FLOOR) : floor
  }

  /**
   * Gets persistence view of card deck (the active card is not persisted, it is always discarded at the end of a turn).
   */
  public toPersistence() : CardDeckPersistence {
    return {
      pile: this._pile.value.map(toDeckCardPersistence),
      discard: this._discard.value.map(toDeckCardPersistence),
      seed: this._seed.value
    }
  }

  /**
   * Creates a shuffled new card deck for the given difficulty level, all cards with the blue banner at the top.
   * @param level Difficulty level
   * @returns CardDeck
   */
  public static new(level: DifficultyLevel) : CardDeck {
    const cards = shuffle(Cards.getAll(level)).map(card => ({ card, rotated: false }))
    return new CardDeck(cards, [], random(0, 4294967295))
  }

  /**
   * Re-creates card deck from persistence.
   */
  public static fromPersistence(persistence : CardDeckPersistence) : CardDeck {
    return new CardDeck(
      persistence.pile.map(fromDeckCardPersistence),
      persistence.discard.map(fromDeckCardPersistence),
      persistence.seed
    )
  }

  private getTopDiscardFloor() : number|undefined {
    const topCard = this._discard.value[0]
    if (!topCard) {
      return undefined
    }
    return getCardSide(topCard).floor
  }

  /**
   * Running out of cards: rotate the first two cards with the blue banner on top in the discard pile,
   * then shuffle the discard pile as new pile.
   * @returns Floor of the most recent card in the discard pile (for the milestone claim) if the pile was empty
   */
  private reshuffleIfPileEmpty() : number|undefined {
    if (this._pile.value.length > 0) {
      return undefined
    }
    const floor = this.getTopDiscardFloor() ?? DEFAULT_FLOOR
    let rotateCount = 0
    const discard = this._discard.value.map(item => {
      if (!item.rotated && rotateCount < ROTATE_ON_RESHUFFLE_COUNT) {
        rotateCount++
        return { card: item.card, rotated: true }
      }
      return item
    })
    const { items, nextSeed } = shuffleSeeded(discard, this._seed.value)
    this._pile.value = items
    this._discard.value = []
    this._seed.value = nextSeed
    return floor
  }

}

function toDeckCardPersistence(deckCard: DeckCard) : DeckCardPersistence {
  return { id: deckCard.card.id, rotated: deckCard.rotated }
}

function fromDeckCardPersistence(persistence: DeckCardPersistence) : DeckCard {
  return { card: Cards.get(persistence.id), rotated: persistence.rotated }
}
