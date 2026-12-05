import Player from '@/services/enum/Player'
import { WindowState } from '@/store/state'

/**
 * VP printed on the delivery spaces of a window per floor 1-5, in fill order of the window's usable spaces
 * (same for all windows of a floor).
 */
const PANE_VP : Record<number, number[]> = {
  1: [1, 0, 0, 0],
  2: [2, 1, 0, 0],
  3: [3, 2, 0, 0],
  4: [4, 2, 1, 0],
  5: [5, 3, 1, 0]
}

/**
 * Gets the VP printed on the windowpane delivery spaces occupied by the player's tokens (used for statistics only).
 * The spaces of a window are filled in a fixed order, so the n-th token in a window gets the n-th VP value of the floor.
 * @param windowStates Windows with their deliveries
 * @param player Player
 */
export default function getWindowPaneVP(windowStates: readonly WindowState[], player: Player) : number {
  return windowStates.reduce((sum, window) => sum + window.deliveries
      .reduce((windowSum, deliveryPlayer, index) =>
          windowSum + (deliveryPlayer === player ? (PANE_VP[window.floor]?.[index] ?? 0) : 0), 0), 0)
}
