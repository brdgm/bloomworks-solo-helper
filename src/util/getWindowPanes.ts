import Player from '@/services/enum/Player'
import WindowSelection from '@/services/enum/WindowSelection'
import { TOP_FLOOR } from '@/services/WindowStates'

const BLOCKED_PANES: Record<WindowSelection, ReadonlySet<number>> = {
  [WindowSelection.LEFT]: new Set([2, 3]),
  [WindowSelection.MIDDLE]: new Set([1]),
  [WindowSelection.RIGHT]: new Set([0])
}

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
    const blocked = floor < TOP_FLOOR && BLOCKED_PANES[windowSelection].has(index)
    if (blocked) {
      return { blocked }
    }
    const pane = { blocked, player: deliveries[deliveryIndex], deliveryIndex }
    deliveryIndex++
    return pane
  })
}
