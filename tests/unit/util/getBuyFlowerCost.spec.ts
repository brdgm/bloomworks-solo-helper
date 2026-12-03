import getBuyFlowerCost from '@/util/getBuyFlowerCost'
import { expect } from 'chai'

describe('util/getBuyFlowerCost', () => {
  it('total cost', () => {
    const expected = [
      { tokens: 6, count: 0, cost: 0 },
      { tokens: 6, count: 1, cost: 4 },
      { tokens: 6, count: 3, cost: 4 + 5 + 6 },
      { tokens: 2, count: 3, cost: 8 + 10 + 12 },
      { tokens: 0, count: 2, cost: 12 + 12 }
    ]
    for (const { tokens, count, cost } of expected) {
      expect(getBuyFlowerCost(tokens, count), `tokens: ${tokens}, count: ${count}`).to.eq(cost)
    }
  })
})
