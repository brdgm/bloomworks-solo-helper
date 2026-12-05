import Player from '@/services/enum/Player'
import WindowSelection from '@/services/enum/WindowSelection'
import { TOP_FLOOR } from '@/services/WindowStates'

export interface WindowPane {
  blocked: boolean
  player?: Player
  deliveryIndex?: number
}

/**
 * Maps deliveries to the four panes in reading order, skipping boarded-up spaces.
 */
export default function getWindowPanes(floor: number, windowSelection: WindowSelection, deliveries: readonly Player[]) : WindowPane[] {
  let deliveryIndex = 0
  return [0, 1, 2, 3].map(index => {
    const blocked = floor < TOP_FLOOR && (
      (windowSelection === WindowSelection.LEFT && index >= 2)
      || (windowSelection === WindowSelection.MIDDLE && index === 1)
      || (windowSelection === WindowSelection.RIGHT && index === 0)
    )
    if (blocked) {
      return { blocked }
    }
    const pane = { blocked, player: deliveries[deliveryIndex], deliveryIndex }
    deliveryIndex++
    return pane
  })
}
