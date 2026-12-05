import getMilestoneClaimFloor from '@/util/getMilestoneClaimFloor'
import { expect } from 'chai'

describe('util/getMilestoneClaimFloor', () => {
  it('getMilestoneClaimFloor', () => {
    const testData = [
      { floor: 3, claimed: [], expected: 3 },
      { floor: 3, claimed: [3], expected: 4 },
      { floor: 4, claimed: [4, 5], expected: 1 },
      { floor: 5, claimed: [5, 1, 2], expected: 3 },
      { floor: 2, claimed: [1, 2, 3, 4, 5], expected: undefined }
    ]
    for (const { floor, claimed, expected } of testData) {
      expect(getMilestoneClaimFloor(floor, claimed), `${floor} ${claimed}`).to.eq(expected)
    }
  })
})
