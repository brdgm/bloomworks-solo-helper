import getBotFlowerVP from '@/util/getBotFlowerVP'
import { expect } from 'chai'

describe('util/getBotFlowerVP', () => {
  it('scores each number of flowers or matches', () => {
    for (const [count, score] of [0, 6, 8, 10, 12, 16].entries()) {
      expect(getBotFlowerVP(count), `count ${count}`).to.eq(score)
    }
    expect(() => getBotFlowerVP(6)).to.throw('Invalid flower count: 6')
  })
})
