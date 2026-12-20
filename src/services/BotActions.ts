import Action from './enum/Action'
import Flower from './enum/Flower'
import FloorSelection from './enum/FloorSelection'
import GardenExtension from './enum/GardenExtension'
import Player from './enum/Player'
import Season from './enum/Season'
import WindowSelection from './enum/WindowSelection'
import { CardSide } from './Card'
import BotPersistenceWrapper from './BotPersistenceWrapper'
import MarketPrices from './MarketPrices'
import WindowStates, { TOP_FLOOR } from './WindowStates'
import { WindowState } from '@/store/state'
import getAllEnumValues from '@brdgm/brdgm-commons/src/util/enum/getAllEnumValues'
import getFlowerMatchCount from '@/util/getFlowerMatchCount'
import getBotFlowerVP from '@/util/getBotFlowerVP'

/** Max. number of flowers in a window box Lady Pei creates (floors 1-4) */
const MAX_WINDOW_BOX_FLOOR = 4

/**
 * Resolves Lady Pei's card actions: makes all decisions from the tracked state and applies the results
 * to Lady Pei's state (garden, windows, reputation awards, VP) and the flower market.
 */
export default class BotActions {

  private readonly botPersistence : BotPersistenceWrapper
  private readonly market : MarketPrices
  private readonly season : Season

  /**
   * @param botPersistence Lady Pei's state (is updated by the action)
   * @param market Flower market (is updated by the action)
   * @param season Current season
   */
  constructor(botPersistence: BotPersistenceWrapper, market: MarketPrices, season: Season) {
    this.botPersistence = botPersistence
    this.market = market
    this.season = season
  }

  private get priority() : readonly Flower[] {
    return this.botPersistence.priority
  }

  private get windowStates() : WindowStates {
    return this.botPersistence.windowStates
  }

  /**
   * Flowers in Lady Pei's garden season matching the current season.
   */
  private get gardenFlowers() : readonly Flower[] {
    return this.botPersistence.garden.getFlowers(this.season)
  }

  /**
   * Resolves the action of the active card side.
   * @param side Active card side
   * @param floors Floor for ? (top card of the discard pile) and the floor of the card action (? / ?+1)
   */
  public execute(side: CardSide, floors: ActionFloors) : BotActionResult {
    const result = this.resolve(side, floors)
    this.botPersistence.addVP(result.vp)
    return result
  }

  private resolve(side: CardSide, floors: ActionFloors) : BotActionResult {
    switch (side.action) {
      case Action.PLANT:
        return this.plant(side.plantCount ?? 1)
      case Action.WINDOW_BOX:
        return this.windowBox()
          ?? this.delivery(undefined, Action.WINDOW_BOX)
          ?? { action: Action.NO_ACTION, vp: 0, fallbackFrom: Action.WINDOW_BOX }
      case Action.DELIVERY:
        return this.delivery(side.floorSelection == FloorSelection.MAX_VP ? undefined : floors.actionFloor ?? floors.discardFloor)
          ?? this.windowBox(Action.DELIVERY)
          ?? { action: Action.NO_ACTION, vp: 0, fallbackFrom: Action.DELIVERY }
      case Action.SALE:
        return this.sale()
      case Action.PRICE_HIKE:
        return this.priceHike(floors.actionFloor ?? floors.discardFloor, side.windowSelection ?? WindowSelection.LEFT)
      case Action.NO_ACTION:
      case Action.TEMPUS_FUGIT:
        return { action: side.action, vp: 0 }
      default:
        throw new Error(`Unsupported action: ${side.action}`)
    }
  }

  /**
   * A. Plant X: most expensive flower of the market, lower its price by one space, plant it in Lady Pei's garden.
   * If there is no space and no extension left, no action.
   */
  private plant(count: number) : PlantActionResult {
    const planted : PlantedFlower[] = []
    const garden = this.botPersistence.garden
    for (let i = 0; i < count && garden.canPlant(this.season); i++) {
      const flower = this.market.getMostExpensiveFlower(this.priority)
      this.market.addToken(flower)
      const target = garden.plant(flower, this.season)
      if (target) {
        planted.push({ flower, season: target.season, extension: target.extension })
      }
    }
    return { action: Action.PLANT, vp: 0, planted }
  }

  /**
   * B. Window Box: most expensive legal window box from the flowers of the current garden season,
   * windows top-to-bottom, left-to-right. Lady Pei places a player token in the window.
   * @returns undefined if no window box is possible
   */
  private windowBox(fallbackFrom?: Action) : WindowBoxActionResult|undefined {
    const gardenFlowers = this.gardenFlowers
    for (let floor = Math.min(MAX_WINDOW_BOX_FLOOR, gardenFlowers.length); floor >= 1; floor--) {
      const windowSelection = this.windowStates.getEmptyWindows(floor)[0]
      if (!windowSelection) {
        continue
      }
      const flowers = this.getArrangementsByPrice(gardenFlowers, floor)
          .find(arrangement => this.windowStates.isArrangementAvailable(floor, arrangement))
      if (flowers) {
        const flowerOrder = getAllEnumValues(Flower)
        const sortedFlowers = flowers.toSorted((a, b) => flowerOrder.indexOf(a) - flowerOrder.indexOf(b))
        this.windowStates.setWindowState(floor, windowSelection, sortedFlowers, [Player.BOT])
        return { action: Action.WINDOW_BOX, vp: getBotFlowerVP(sortedFlowers.length), floor, windowSelection, flowers: sortedFlowers, fallbackFrom }
      }
    }
    return undefined
  }

  /**
   * C. Delivery to an open window with the most matching flowers to the current garden season.
   * @param startFloor Floor for ? / ?+1 (proceed upward, wrapping around to floor 1), undefined for Max VP
   * @returns undefined if there is no open window
   */
  private delivery(startFloor?: number, fallbackFrom?: Action) : DeliveryActionResult|undefined {
    const window = startFloor === undefined ? this.getDeliveryWindowMaxVP() : this.getDeliveryWindowFromFloor(startFloor)
    if (!window) {
      return undefined
    }
    const { floor, windowSelection, flowers } = window
    const matchCount = getFlowerMatchCount(flowers, [...this.gardenFlowers])
    this.windowStates.addDelivery(floor, windowSelection, Player.BOT)
    let reputationAwardFloor : number|undefined
    if (floor == TOP_FLOOR) {
      reputationAwardFloor = this.botPersistence.reputationAwardTokens.addTokenToFloorWithFewestTokens(this.windowStates)
    }
    return { action: Action.DELIVERY, vp: getBotFlowerVP(matchCount), floor, windowSelection,
        flowers: [...flowers], matchCount, reputationAwardFloor, fallbackFrom }
  }

  /**
   * D. Sale: most expensive flower of the current garden season, lower its price by one space,
   * VP = price of the filled space (1 VP if the market column was full).
   */
  private sale() : SaleActionResult {
    const flower = this.market.sortByPrice(this.gardenFlowers, this.priority)[0]
    const price = this.market.addToken(flower)
    return { action: Action.SALE, vp: price ?? 1, flower, marketFull: price === undefined }
  }

  /**
   * E. Price Hike: increase the price of each flower of the chosen window box by one space.
   * If the window has no window box, proceed left-to-right, top-to-bottom (down to floor 1, no wrapping).
   */
  private priceHike(floor: number, windowSelection: WindowSelection) : PriceHikeActionResult {
    const window = this.getPriceHikeWindow(floor, windowSelection)
    if (!window) {
      return { action: Action.PRICE_HIKE, vp: 0, flowers: [] }
    }
    for (const flower of window.flowers) {
      this.market.removeToken(flower)
    }
    return { action: Action.PRICE_HIKE, vp: 0, floor: window.floor, windowSelection: window.windowSelection, flowers: [...window.flowers] }
  }

  /**
   * All distinct arrangements of the given size from the flowers, most expensive first
   * (by total price, ties by the more expensive flowers/Pei Priority).
   */
  private getArrangementsByPrice(flowers: readonly Flower[], size: number) : Flower[][] {
    const sortedFlowers = this.market.sortByPrice(flowers, this.priority)
    const flowerRank = this.market.sortByPrice(getAllEnumValues(Flower), this.priority)
    const arrangements = new Map<string,Flower[]>()
    for (const combination of getCombinations(sortedFlowers, size)) {
      arrangements.set(combination.join(','), combination)
    }
    const totalPrice = (arrangement: Flower[]) => arrangement.reduce((sum, flower) => sum + this.market.getPrice(flower), 0)
    return [...arrangements.values()].toSorted((a, b) => totalPrice(b) - totalPrice(a)
        || compareByRank(a, b, flowerRank))
  }

  private getDeliveryWindowFromFloor(startFloor: number) : WindowState|undefined {
    const openWindows = this.windowStates.getOpenWindows()
    for (let i = 0; i < TOP_FLOOR; i++) {
      const floor = ((startFloor - 1 + i) % TOP_FLOOR) + 1
      const floorWindows = openWindows.filter(w => w.floor == floor)
      if (floorWindows.length > 0) {
        return floorWindows.toSorted((a, b) => this.getMatchCount(b) - this.getMatchCount(a))[0]
      }
    }
    return undefined
  }

  private getDeliveryWindowMaxVP() : WindowState|undefined {
    const windowOrder = getAllEnumValues(WindowSelection)
    return this.windowStates.getOpenWindows().toSorted((a, b) => this.getMatchCount(b) - this.getMatchCount(a)
        || a.floor - b.floor
        || windowOrder.indexOf(a.windowSelection) - windowOrder.indexOf(b.windowSelection))[0]
  }

  private getMatchCount(window: WindowState) : number {
    return getFlowerMatchCount(window.flowers, [...this.gardenFlowers])
  }

  private getPriceHikeWindow(startFloor: number, startWindow: WindowSelection) : WindowState|undefined {
    if (startFloor >= TOP_FLOOR) {
      return this.windowStates.getWindowState(TOP_FLOOR, WindowSelection.LEFT)
    }
    const windowOrder = getAllEnumValues(WindowSelection)
    for (let floor = startFloor; floor >= 1; floor--) {
      const windows = floor == startFloor ? windowOrder.slice(windowOrder.indexOf(startWindow)) : windowOrder
      for (const windowSelection of windows) {
        const window = this.windowStates.getWindowState(floor, windowSelection)
        if (window) {
          return window
        }
      }
    }
    return undefined
  }

}

/**
 * Gets all combinations of the given size, keeping the order of the items.
 */
function getCombinations<T>(items: readonly T[], size: number, start = 0) : T[][] {
  if (size == 0) {
    return [[]]
  }
  const result : T[][] = []
  for (let i = start; i <= items.length - size; i++) {
    for (const rest of getCombinations(items, size - 1, i + 1)) {
      result.push([items[i], ...rest])
    }
  }
  return result
}

function compareByRank(a: Flower[], b: Flower[], rank: Flower[]) : number {
  for (let i = 0; i < a.length; i++) {
    const diff = rank.indexOf(a[i]) - rank.indexOf(b[i])
    if (diff != 0) {
      return diff
    }
  }
  return 0
}

export interface ActionFloors {
  /** Floor for ?: floor of the top card of the discard pile (floor 1 if empty) */
  discardFloor: number
  /** Floor of the card action (? or ?+1), if the card has a floor selection */
  actionFloor?: number
}

interface BotActionResultBase {
  action: Action
  /** VP gained by Lady Pei */
  vp: number
  /** Action of the card, if it was not possible and this action was taken instead */
  fallbackFrom?: Action
}

export interface PlantedFlower {
  flower: Flower
  season: Season
  extension?: GardenExtension
}

export interface PlantActionResult extends BotActionResultBase {
  action: Action.PLANT
  /** Planted flowers (empty if there is no space in the garden) */
  planted: PlantedFlower[]
}

export interface WindowBoxActionResult extends BotActionResultBase {
  action: Action.WINDOW_BOX
  floor: number
  windowSelection: WindowSelection
  flowers: Flower[]
}

export interface DeliveryActionResult extends BotActionResultBase {
  action: Action.DELIVERY
  floor: number
  windowSelection: WindowSelection
  /** Flower arrangement of the window */
  flowers: Flower[]
  matchCount: number
  /** Floor of the reputation award for a player token after a delivery to the 5th floor */
  reputationAwardFloor?: number
}

export interface SaleActionResult extends BotActionResultBase {
  action: Action.SALE
  flower: Flower
  marketFull: boolean
}

export interface PriceHikeActionResult extends BotActionResultBase {
  action: Action.PRICE_HIKE
  /** Window used (undefined if there is no window box) */
  floor?: number
  windowSelection?: WindowSelection
  /** Flowers whose price was increased */
  flowers: Flower[]
}

export interface OtherActionResult extends BotActionResultBase {
  action: Action.NO_ACTION | Action.TEMPUS_FUGIT
}

export type BotActionResult = PlantActionResult | WindowBoxActionResult | DeliveryActionResult
    | SaleActionResult | PriceHikeActionResult | OtherActionResult
