import { cloneDeep } from 'lodash'
import { ReputationAwardToken } from '@/store/state'
import { ref } from 'vue'
import Player from './enum/Player'
import WindowStates from './WindowStates'

/**
 * Manages player tokens on reputation awards per floor.
 */
export default class ReputationAwardTokens {

  private readonly _tokens

  private constructor(tokens : ReputationAwardToken[]) {
    this._tokens = ref(tokens)
  }

  public addToken(floor: number) : void {
    const existing = this._tokens.value.find(token => token.floor === floor)
    if (existing) {
      existing.count++
    } else {
      this._tokens.value.push({ floor, count: 1 })
    }
  }

  /**
   * Adds a token to the reputation award on the floor (1-4) with the fewest total tokens.
   * Total tokens per floor = bot deliveries across all windows on that floor + reputation award tokens.
   * Ties are broken by choosing the highest floor.
   * @returns the chosen floor number
   */
  public addTokenToFloorWithFewestTokens(windowStates: WindowStates) : number {
    let bestFloor = 4
    let bestCount = Infinity
    for (let floor = 1; floor <= 4; floor++) {
      const total = this.getBotTokenCount(windowStates, floor)
      if (total <= bestCount) {
        bestCount = total
        bestFloor = floor
      }
    }
    this.addToken(bestFloor)
    return bestFloor
  }

  /**
   * Lady Pei's player tokens on a floor (1-4): her tokens in the windows and on the reputation award.
   */
  public getBotTokenCount(windowStates: WindowStates, floor: number) : number {
    return windowStates.getDeliveriesByPlayer(Player.BOT, floor) + this.getTokenCount(floor)
  }

  public getTokenCount(floor: number) : number {
    return this._tokens.value.find(token => token.floor === floor)?.count ?? 0
  }

  public toPersistence() : ReputationAwardToken[] {
    return cloneDeep(this._tokens.value)
  }

  public static new() : ReputationAwardTokens {
    return new ReputationAwardTokens([])
  }

  public static fromPersistence(persistence : ReputationAwardToken[]) : ReputationAwardTokens {
    return new ReputationAwardTokens(cloneDeep(persistence))
  }

}
