import { cloneDeep } from 'lodash'
import { BotPersistence } from '@/store/state'
import { ref } from 'vue'
import Flower from './enum/Flower'
import CardDeck from './CardDeck'
import BotGarden from './BotGarden'
import WindowStates from './WindowStates'
import ReputationAwardTokens from './ReputationAwardTokens'

/**
 * Number of drawn PASS cards in a season after which Lady Pei passes.
 */
export const PASS_CARD_LIMIT = 2

/**
 * Bot persistence wrapper.
 */
export default class BotPersistenceWrapper {

  private readonly _cardDeck : CardDeck
  private readonly _passCardCount
  private readonly _priority : readonly Flower[]
  private readonly _vp
  private readonly _garden : BotGarden
  private readonly _claimedMilestones
  private readonly _windowStates : WindowStates
  private readonly _reputationAwardTokens : ReputationAwardTokens

  public constructor(params: BotPersistenceParams) {
    this._cardDeck = params.cardDeck
    this._passCardCount = ref(params.passCardCount)
    this._priority = params.priority
    this._vp = ref(params.vp)
    this._garden = params.garden
    this._claimedMilestones = ref(params.claimedMilestones)
    this._windowStates = params.windowStates
    this._reputationAwardTokens = params.reputationAwardTokens
  }

  public get cardDeck() : CardDeck {
    return this._cardDeck
  }

  /**
   * PASS cards drawn this season (position of the token on the pass track of the Lady Pei board).
   */
  public get passCardCount() : number {
    return this._passCardCount.value
  }

  /**
   * Moves the token on the pass track one space to the right.
   * @returns true if Lady Pei passes now
   */
  public addPassCard() : boolean {
    this._passCardCount.value = Math.min(this._passCardCount.value + 1, PASS_CARD_LIMIT)
    return this._passCardCount.value >= PASS_CARD_LIMIT
  }

  /**
   * Pei Priority: flower colors, highest first (tie breaks).
   */
  public get priority() : readonly Flower[] {
    return this._priority
  }

  /**
   * VP gained by Lady Pei's actions.
   */
  public get vp() : number {
    return this._vp.value
  }

  public addVP(vp: number) : void {
    this._vp.value += vp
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

  public get reputationAwardTokens() : ReputationAwardTokens {
    return this._reputationAwardTokens
  }

  /**
   * Gets persistence view.
   */
  public toPersistence() : BotPersistence {
    return {
      cardDeck: this._cardDeck.toPersistence(),
      passCardCount: this._passCardCount.value,
      priority: [...this._priority],
      vp: this._vp.value,
      garden: this._garden.toPersistence(),
      claimedMilestones: cloneDeep(this._claimedMilestones.value),
      windowStates: this._windowStates.toPersistence(),
      reputationAwardTokens: this._reputationAwardTokens.toPersistence()
    }
  }

  /**
   * Re-creates from persistence.
   */
  public static fromPersistence(persistence : BotPersistence) : BotPersistenceWrapper {
    return new BotPersistenceWrapper({
      cardDeck: CardDeck.fromPersistence(persistence.cardDeck),
      passCardCount: persistence.passCardCount,
      priority: [...persistence.priority],
      vp: persistence.vp,
      garden: BotGarden.fromPersistence(persistence.garden),
      claimedMilestones: cloneDeep(persistence.claimedMilestones),
      windowStates: WindowStates.fromPersistence(persistence.windowStates),
      reputationAwardTokens: ReputationAwardTokens.fromPersistence(persistence.reputationAwardTokens)
    })
  }

}

export interface BotPersistenceParams {
  cardDeck: CardDeck
  passCardCount: number
  priority: Flower[]
  vp: number
  garden: BotGarden
  claimedMilestones: number[]
  windowStates: WindowStates
  reputationAwardTokens: ReputationAwardTokens
}
