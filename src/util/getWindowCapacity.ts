import WindowSelection from '@/services/enum/WindowSelection'

/** Delivery spaces of the single 5th floor window */
const TOP_FLOOR_CAPACITY = 4
/** Usable delivery spaces per window column on floors 1-4 of the 2-player apartment board (some spaces are boarded up) */
const COLUMN_CAPACITY : Record<WindowSelection, number> = {
  [WindowSelection.LEFT]: 2,
  [WindowSelection.MIDDLE]: 3,
  [WindowSelection.RIGHT]: 3
}

/**
 * Gets the number of usable delivery spaces of a window on the 2-player side of the apartment board.
 * @param floor Floor 1-5
 * @param windowSelection Window column (the 5th floor has only one window)
 */
export default function getWindowCapacity(floor: number, windowSelection: WindowSelection) : number {
  if (floor >= 5) {
    return TOP_FLOOR_CAPACITY
  }
  return COLUMN_CAPACITY[windowSelection]
}
