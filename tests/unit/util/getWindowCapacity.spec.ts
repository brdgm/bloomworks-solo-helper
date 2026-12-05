import getWindowCapacity from '@/util/getWindowCapacity'
import WindowSelection from '@/services/enum/WindowSelection'
import { expect } from 'chai'

describe('util/getWindowCapacity', () => {
  it('capacity per floor and window', () => {
    const expected = [
      { floor: 1, windowSelection: WindowSelection.LEFT, capacity: 2 },
      { floor: 2, windowSelection: WindowSelection.MIDDLE, capacity: 3 },
      { floor: 4, windowSelection: WindowSelection.RIGHT, capacity: 3 },
      { floor: 5, windowSelection: WindowSelection.LEFT, capacity: 4 }
    ]
    for (const { floor, windowSelection, capacity } of expected) {
      expect(getWindowCapacity(floor, windowSelection), `${floor}${windowSelection}`).to.eq(capacity)
    }
  })
})
