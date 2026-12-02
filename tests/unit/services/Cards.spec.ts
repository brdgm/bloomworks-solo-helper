import Cards from '@/services/Cards'
import Action from '@/services/enum/Action'
import DifficultyLevel from '@/services/enum/DifficultyLevel'
import { expect } from 'chai'

describe('services/Cards', () => {
  it('get', () => {
    const card = Cards.get('AS07')

    expect(card.id).to.eq('AS07')
    expect(card.upright.action).to.eq(Action.PLANT)
    expect(card.upright.plantCount).to.eq(2)
    expect(card.rotated.action).to.eq(Action.DELIVERY)
  })

  it('get unknown card', () => {
    expect(() => Cards.get('X99')).to.throw('No item with key: X99')
  })

  it('getAll per level', () => {
    const expectedCounts = [
      { level: DifficultyLevel.LEVEL_0, count: 14 },
      { level: DifficultyLevel.LEVEL_1, count: 16 },
      { level: DifficultyLevel.LEVEL_2, count: 18 },
      { level: DifficultyLevel.LEVEL_3, count: 20 },
      { level: DifficultyLevel.LEVEL_4, count: 21 }
    ]
    for (const { level, count } of expectedCounts) {
      expect(Cards.getAll(level), `level ${level}`).to.have.lengthOf(count)
    }
  })

  it('pass banners and temporary sides of starting cards', () => {
    const cards = Cards.getAll(DifficultyLevel.LEVEL_0)

    expect(cards.filter(card => card.upright.pass)).to.have.lengthOf(9)
    expect(cards.filter(card => card.rotated.pass)).to.have.lengthOf(10)
    expect(cards.filter(card => card.upright.temporary).map(card => card.id)).to.eql(['AS04', 'AS08', 'AS13'])
    expect(cards.filter(card => card.upright.floor === undefined).map(card => card.id)).to.eql(['AS04', 'AS08', 'AS13'])
  })
})
