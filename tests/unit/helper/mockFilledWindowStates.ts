import WindowStates from '@/services/WindowStates'
import Flower from '@/services/enum/Flower'
import Player from '@/services/enum/Player'
import { WindowState } from '@/store/state'
import getWindowCapacity from '@/util/getWindowCapacity'

/**
 * Apartment board with all windows arranged and all windowpanes filled by the player.
 */
export default function mockFilledWindowStates() : WindowState[] {
  const windows : WindowState[] = []
  for (let floor = 5; floor >= 1; floor--) {
    for (const windowSelection of WindowStates.getWindowSelections(floor)) {
      windows.push({ floor, windowSelection, flowers: new Array(floor).fill(Flower.RED),
          deliveries: new Array(getWindowCapacity(floor, windowSelection)).fill(Player.PLAYER) })
    }
  }
  return windows
}
