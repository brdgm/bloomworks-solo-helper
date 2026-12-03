import { cloneDeep } from 'lodash'
import { WindowState } from '@/store/state'
import { ref } from 'vue'
import WindowSelection from './enum/WindowSelection'
import Flower from './enum/Flower'
import Player from './enum/Player'
import getAllEnumValues from '@brdgm/brdgm-commons/src/util/enum/getAllEnumValues'
import getWindowCapacity from '@/util/getWindowCapacity'

export const TOP_FLOOR = 5

/**
 * Stores the windows of the apartment board that already have a flower arrangement (window box),
 * with their deliveries. Floors 1-4 have 3 windows (left, middle, right), the 5th floor has 1 window with a preset arrangement.
 */
export default class WindowStates {

  private readonly _windowStates

  private constructor(windowStates : WindowState[]) {
    this._windowStates = ref(windowStates)
    this.sortFloorsWindows()
  }

  /**
   * Defined windows, sorted top-to-bottom, left-to-right.
   */
  public get windowStates() : readonly WindowState[] {
    return this._windowStates.value
  }

  public getWindowState(floor: number, windowSelection: WindowSelection) : WindowState|undefined {
    return this._windowStates.value.find(dw => dw.floor === floor && dw.windowSelection === windowSelection)
  }

  public setWindowState(floor: number, windowSelection: WindowSelection, flowers: Flower[], deliveries: Player[]) : void {
    const existing = this.getWindowState(floor, windowSelection)
    if (existing) {
      existing.flowers = flowers
      existing.deliveries = deliveries
    } else {
      this._windowStates.value.push({ floor, windowSelection, flowers, deliveries })
      this.sortFloorsWindows()
    }
  }

  public addDelivery(floor: number, windowSelection: WindowSelection, player: Player) : void {
    const existing = this.getWindowState(floor, windowSelection)
    if (!existing) {
      throw new Error(`Window state for floor ${floor} and ${windowSelection} not found.`)
    }
    existing.deliveries.push(player)
  }

  public removeWindowState(floor: number, windowSelection: WindowSelection) : void {
    this._windowStates.value = this._windowStates.value.filter(dw => dw.floor !== floor || dw.windowSelection !== windowSelection)
  }

  /**
   * Makes a delivery: to an arranged window, or to an empty window setting its flower arrangement.
   */
  public deliver(player: Player, delivery: Delivery) : void {
    const { floor, windowSelection, flowers } = delivery
    if (this.getWindowState(floor, windowSelection)) {
      this.addDelivery(floor, windowSelection, player)
    }
    else if (flowers) {
      this.setWindowState(floor, windowSelection, [...flowers], [player])
    }
    else {
      throw new Error(`Flower arrangement missing for empty window on floor ${floor} and ${windowSelection}.`)
    }
  }

  /**
   * Number of free delivery spaces of a window.
   */
  public getFreeSpaces(floor: number, windowSelection: WindowSelection) : number {
    const deliveries = this.getWindowState(floor, windowSelection)?.deliveries.length ?? 0
    return Math.max(0, getWindowCapacity(floor, windowSelection) - deliveries)
  }

  /**
   * Open windows: windows with a flower arrangement and at least 1 free delivery space, sorted top-to-bottom, left-to-right.
   */
  public getOpenWindows() : WindowState[] {
    return this._windowStates.value.filter(w => this.getFreeSpaces(w.floor, w.windowSelection) > 0)
  }

  /**
   * Windows without flower arrangement on the given floor (1-4), left-to-right.
   */
  public getEmptyWindows(floor: number) : WindowSelection[] {
    if (floor >= TOP_FLOOR) {
      return []
    }
    return getAllEnumValues(WindowSelection).filter(windowSelection => !this.getWindowState(floor, windowSelection))
  }

  /**
   * Checks if the flower arrangement differs from all other arrangements on the floor (order of flowers is irrelevant).
   */
  public isArrangementAvailable(floor: number, flowers: Flower[]) : boolean {
    return !this._windowStates.value.some(w => w.floor === floor && isSameArrangement(w.flowers, flowers))
  }

  /**
   * Checks if all windowpanes are filled (all windows have a flower arrangement and no free delivery space),
   * so no further deliveries are possible.
   */
  public isAllWindowpanesFilled() : boolean {
    for (let floor = TOP_FLOOR; floor >= 1; floor--) {
      for (const windowSelection of WindowStates.getWindowSelections(floor)) {
        if (!this.getWindowState(floor, windowSelection) || this.getFreeSpaces(floor, windowSelection) > 0) {
          return false
        }
      }
    }
    return true
  }

  /**
   * Gets the total number of deliveries made by the specified player.
   */
  public getTotalDeliveriesByPlayer(player: Player) : number {
    return this._windowStates.value.reduce((sum, w) => sum + w.deliveries.filter(p => p === player).length, 0)
  }

  /**
   * Gets the number of player tokens of the specified player in the windows of the floor.
   */
  public getDeliveriesByPlayer(player: Player, floor: number) : number {
    return this._windowStates.value.filter(w => w.floor === floor)
        .reduce((sum, w) => sum + w.deliveries.filter(p => p === player).length, 0)
  }

  /**
   * Sorts the windows by floor (descending) and window position (left, middle, right).
   */
  private sortFloorsWindows() : void {
    const selectionOrder = getAllEnumValues(WindowSelection)
    this._windowStates.value.sort((a, b) =>
      b.floor - a.floor || selectionOrder.indexOf(a.windowSelection) - selectionOrder.indexOf(b.windowSelection)
    )
  }

  /**
   * Gets persistence view.
   */
  public toPersistence() : WindowState[] {
    return cloneDeep(this._windowStates.value)
  }

  /**
   * Window columns of a floor: 1 window on the 5th floor, otherwise left, middle, right.
   */
  public static getWindowSelections(floor: number) : WindowSelection[] {
    if (floor >= TOP_FLOOR) {
      return [WindowSelection.LEFT]
    }
    return getAllEnumValues(WindowSelection)
  }

  /**
   * Initialize with empty instance, only containing the preset 5th floor arrangement (1 of each flower color).
   */
  public static new() : WindowStates {
    return new WindowStates([
      { floor: TOP_FLOOR, windowSelection: WindowSelection.LEFT, flowers: getAllEnumValues(Flower), deliveries: [] }
    ])
  }

  /**
   * Re-creates from persistence.
   */
  public static fromPersistence(persistence : WindowState[]) : WindowStates {
    return new WindowStates(cloneDeep(persistence))
  }

}

function isSameArrangement(a: Flower[], b: Flower[]) : boolean {
  if (a.length !== b.length) return false
  const sortedA = a.toSorted((x, y) => x.localeCompare(y))
  const sortedB = b.toSorted((x, y) => x.localeCompare(y))
  return sortedA.every((f, i) => f === sortedB[i])
}

/**
 * Delivery to a window. The flower arrangement is only needed for an empty window.
 */
export interface Delivery {
  floor: number
  windowSelection: WindowSelection
  flowers?: Flower[]
}
