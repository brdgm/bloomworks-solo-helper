import shuffleSeeded from '@/util/shuffleSeeded'
import { expect } from 'chai'

describe('util/shuffleSeeded', () => {
  it('same seed returns same order', () => {
    const items = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

    const result1 = shuffleSeeded(items, 4711)
    const result2 = shuffleSeeded(items, 4711)

    expect(result1).to.eql(result2)
    expect(result1.items.toSorted((a, b) => a - b)).to.eql(items)
    expect(items).to.eql([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
  })

  it('different seeds return different orders', () => {
    const items = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

    const result1 = shuffleSeeded(items, 1)
    const result2 = shuffleSeeded(items, 2)

    expect(result1.items).to.not.eql(result2.items)
    expect(result1.nextSeed).to.not.eq(1)
  })
})
