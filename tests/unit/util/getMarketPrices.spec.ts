import getMarketPrices from '@/util/getMarketPrices'
import { expect } from 'chai'

describe('util/getMarketPrices', () => {
  it('prices per token count', () => {
    const expected = [
      { tokens: 0, buy: 12, sell: 10 },
      { tokens: 1, buy: 10, sell: 8 },
      { tokens: 2, buy: 8, sell: 7 },
      { tokens: 3, buy: 7, sell: 6 },
      { tokens: 4, buy: 6, sell: 5 },
      { tokens: 5, buy: 5, sell: 4 },
      { tokens: 6, buy: 4, sell: 3 },
      { tokens: 7, buy: 3, sell: 2 },
      { tokens: 8, buy: 2, sell: 1 }
    ]
    for (const { tokens, buy, sell } of expected) {
      expect(getMarketPrices(tokens), `tokens: ${tokens}`).to.eql({ buy, sell })
    }
  })
})
