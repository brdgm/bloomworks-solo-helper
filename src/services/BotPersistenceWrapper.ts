import { cloneDeep } from 'lodash'
import { BotPersistence } from '@/store/state'
import { ref } from 'vue'
import Flower from './enum/Flower'
import CardDeck from './CardDeck'
import BotGarden from './BotGarden'
import WindowStates from './WindowStates'
import BillboardMarkers from './BillboardMarkers'

/**
 * Number of drawn PASS cards in a season after which Lady Pei passes.
 */
export const PASS_CARD_LIMIT = 3

/**
 * Bot persistence wrapper.
 */
export default class BotPersistenceWrapper {

  private readonly _cardDeck : CardDeck
  private readonly _passCardCount
  private readonly _garden : BotGarden
  private readonly _claimedMilestones
  private readonly _windowStates : WindowStates
  private readonly _billboardMarkers : BillboardMarkers

  public constructor(cardDeck : CardDeck, passCardCount : number, garden : BotGarden, claimedMilestones : number[],
      windowStates : WindowStates, billboardMarkers : BillboardMarkers) {
    this._cardDeck = cardDeck
    this._passCardCount = ref(passCardCount)
    this._garden = garden
    this._claimedMilestones = ref(claimedMilestones)
    this._windowStates = windowStates
    this._billboardMarkers = billboardMarkers
  }

  public get cardDeck() : CardDeck {
    return this._cardDeck
  }

  /**
   * PASS cards drawn this season (position of the marker on the pass track of the Lady Pei board).
   */
  public get passCardCount() : number {
    return this._passCardCount.value
  }

  /**
   * Moves the marker on the pass track one space to the right.
   * @returns true if Lady Pei passes now
   */
  public addPassCard() : boolean {
    this._passCardCount.value = Math.min(this._passCardCount.value + 1, PASS_CARD_LIMIT)
    return this._passCardCount.value >= PASS_CARD_LIMIT
  }

  public get garden() : BotGarden {
    return this._garden
  }

  /**
   * Floors of the milestones claimed by Lady Pei.
   */
  public get claimedMilestones() : readonly number[] {
    return this._claimedMilestones.value
  }

  public addClaimedMilestone(floor: number) : void {
    this._claimedMilestones.value = [...this._claimedMilestones.value, floor]
  }

  public get windowStates() : WindowStates {
    return this._windowStates
  }

  public get billboardMarkers() : BillboardMarkers {
    return this._billboardMarkers
  }

  /**
   * Gets persistence view.
   */
  public toPersistence() : BotPersistence {
    return {
      cardDeck: this._cardDeck.toPersistence(),
      passCardCount: this._passCardCount.value,
      garden: this._garden.toPersistence(),
      claimedMilestones: cloneDeep(this._claimedMilestones.value),
      windowStates: this._windowStates.toPersistence(),
      billboardMarkers: this._billboardMarkers.toPersistence()
    }
  }

  /**
   * Re-creates from persistence.
   */
  public static fromPersistence(persistence : BotPersistence, flowerOrder: Flower[]) : BotPersistenceWrapper {
    return new BotPersistenceWrapper(
      CardDeck.fromPersistence(persistence.cardDeck),
      persistence.passCardCount,
      BotGarden.fromPersistence(persistence.garden, flowerOrder),
      cloneDeep(persistence.claimedMilestones),
      WindowStates.fromPersistence(persistence.windowStates),
      BillboardMarkers.fromPersistence(persistence.billboardMarkers)
    )
  }

}
