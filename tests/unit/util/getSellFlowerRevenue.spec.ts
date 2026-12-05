import getSellFlowerRevenue from '@/util/getSellFlowerRevenue'
import { expect } from 'chai'

describe('util/getSellFlowerRevenue', () => {
  it('total revenue', () => {
    const expected = [
      { tokens: 6, count: 0, revenue: 0 },
      { tokens: 6, count: 1, revenue: 3 },
      { tokens: 6, count: 2, revenue: 3 + 2 },
      { tokens: 6, count: 4, revenue: 3 + 2 + 1 + 1 },
      { tokens: 0, count: 2, revenue: 10 + 8 }
    ]
    for (const { tokens, count, revenue } of expected) {
      expect(getSellFlowerRevenue(tokens, count), `tokens: ${tokens}, count: ${count}`).to.eq(revenue)
    }
  })
})
