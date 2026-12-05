import Player from '@/services/enum/Player'
import { WindowState } from '@/store/state'
import getWindowPanes from '@/util/getWindowPanes'

/**
 * VP printed on each physical pane, in reading order, per floor 1-5.
 */
const PANE_VP : Record<number, number[]> = {
  1: [1, 0, 0, 0],
  2: [2, 1, 0, 0],
  3: [3, 2, 0, 0],
  4: [4, 2, 1, 0],
  5: [5, 3, 1, 0]
}

/**
 * Gets the VP printed on the windowpane delivery spaces occupied by the player's tokens.
 * Blocked panes are skipped when mapping deliveries to physical spaces.
 * @param windowStates Windows with their deliveries
 * @param player Player
 */
export default function getWindowPaneVP(windowStates: readonly WindowState[], player: Player) : number {
  return windowStates.reduce((sum, window) => sum
      + getWindowPanes(window.floor, window.windowSelection, window.deliveries)
          .reduce((windowSum, pane, index) =>
              windowSum + (pane.player === player ? (PANE_VP[window.floor]?.[index] ?? 0) : 0), 0), 0)
}
