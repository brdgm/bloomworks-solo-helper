import Cards from '@/services/Cards'
import Action from '@/services/enum/Action'
import DifficultyLevel from '@/services/enum/DifficultyLevel'
import FloorSelection from '@/services/enum/FloorSelection'
import { expect } from 'chai'

describe('services/Cards', () => {
  it('get', () => {
    const card = Cards.get('A107')

    expect(card.id).to.eq('A107')
    expect(card.upright.action).to.eq(Action.PLANT)
    expect(card.upright.plantCount).to.eq(2)
    expect(card.rotated.action).to.eq(Action.DELIVERY)
    expect(card.rotated.floorSelection).to.eq(FloorSelection.MAX_VP)
  })

  it('get unknown card', () => {
    expect(() => Cards.get('X99')).to.throw('No item with key: X99')
  })

  it('getAll per level', () => {
    const expectedCounts = [
      { level: DifficultyLevel.LEVEL_1, count: 14 },
      { level: DifficultyLevel.LEVEL_2, count: 16 },
      { level: DifficultyLevel.LEVEL_3, count: 18 },
      { level: DifficultyLevel.LEVEL_4, count: 20 },
      { level: DifficultyLevel.LEVEL_5, count: 21 }
    ]
    for (const { level, count } of expectedCounts) {
      expect(Cards.getAll(level), `level ${level}`).to.have.lengthOf(count)
    }
  })

  it('uses the printed identifiers for each difficulty level', () => {
    const expected = [
      ['A101', 'A102', 'A103', 'A104', 'A105', 'A106', 'A107', 'A108', 'A109', 'A110', 'A111', 'A112', 'A113', 'A114'],
      ['A201', 'A202'],
      ['A301', 'A302'],
      ['A401', 'A402'],
      ['A501']
    ]
    for (const [index, ids] of expected.entries()) {
      const level = index + 1
      const cards = Cards.getAll(level).filter(card => card.level === level)
      expect(cards.map(card => card.id), `level ${level}`).to.eql(ids)
    }
  })

  it('pass banners and temporary sides of starting cards', () => {
    const cards = Cards.getAll(DifficultyLevel.LEVEL_1)

    expect(cards.filter(card => card.upright.pass)).to.have.lengthOf(9)
    expect(cards.filter(card => card.rotated.pass)).to.have.lengthOf(10)
    expect(cards.filter(card => card.upright.temporary).map(card => card.id)).to.eql(['A104', 'A108', 'A113'])
    const allCards = Cards.getAll(DifficultyLevel.LEVEL_5)
    expect(allCards.flatMap(card => [card.upright, card.rotated]).filter(side => side.floor === undefined)).to.have.lengthOf(0)
    expect(Cards.get('A104').rotated).to.deep.include({ action: Action.DELIVERY, floorSelection: FloorSelection.DISCARD, floor: 1 })
    expect(Cards.get('A104').upright.floor).to.eq(1)
    expect(Cards.get('A108').upright.floor).to.eq(1)
    expect(Cards.get('A113').upright.floor).to.eq(1)
  })
})
