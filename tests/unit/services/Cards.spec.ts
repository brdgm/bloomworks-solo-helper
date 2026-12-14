import Cards from '@/services/Cards'
import Action from '@/services/enum/Action'
import DifficultyLevel from '@/services/enum/DifficultyLevel'
import FloorSelection from '@/services/enum/FloorSelection'
import WindowSelection from '@/services/enum/WindowSelection'
import { expect } from 'chai'

describe('services/Cards', () => {
  it('uses the exact card sides from the revised deck', () => {
    const expected = [
      ['A101', { action: Action.WINDOW_BOX, pass: true, floor: 1 }, { action: Action.WINDOW_BOX, pass: true, floor: 2 }],
      ['A102', { action: Action.WINDOW_BOX, temporary: true, pass: true }, { action: Action.DELIVERY, floorSelection: FloorSelection.DISCARD, floor: 1 }],
      ['A103', { action: Action.WINDOW_BOX, pass: true, floor: 1 }, { action: Action.DELIVERY, floorSelection: FloorSelection.DISCARD, pass: true, floor: 3 }],
      ['A104', { action: Action.DELIVERY, floorSelection: FloorSelection.DISCARD, pass: true, floor: 2 }, { action: Action.DELIVERY, floorSelection: FloorSelection.DISCARD_PLUS_1, pass: true, floor: 4 }],
      ['A105', { action: Action.PLANT, plantCount: 2, pass: true, floor: 1 }, { action: Action.PLANT, plantCount: 1, pass: true, floor: 3 }],
      ['A106', { action: Action.PLANT, plantCount: 2, pass: true, floor: 2 }, { action: Action.PLANT, plantCount: 1, pass: true, floor: 4 }],
      ['A107', { action: Action.PRICE_HIKE, floorSelection: FloorSelection.DISCARD, windowSelection: WindowSelection.LEFT, temporary: true }, { action: Action.PRICE_HIKE, floorSelection: FloorSelection.DISCARD_PLUS_1, windowSelection: WindowSelection.LEFT, floor: 1 }],
      ['A108', { action: Action.PRICE_HIKE, floorSelection: FloorSelection.DISCARD, windowSelection: WindowSelection.MIDDLE, floor: 1 }, { action: Action.PRICE_HIKE, floorSelection: FloorSelection.DISCARD_PLUS_1, windowSelection: WindowSelection.MIDDLE, floor: 2 }],
      ['A109', { action: Action.PRICE_HIKE, floorSelection: FloorSelection.DISCARD, windowSelection: WindowSelection.RIGHT, floor: 3 }, { action: Action.PRICE_HIKE, floorSelection: FloorSelection.DISCARD_PLUS_1, windowSelection: WindowSelection.RIGHT, floor: 5 }],
      ['A110', { action: Action.NO_ACTION, temporary: true, pass: true }, { action: Action.SALE, floor: 3 }],
      ['A111', { action: Action.PRICE_HIKE, floorSelection: FloorSelection.DISCARD, windowSelection: WindowSelection.LEFT, temporary: true }, { action: Action.SALE, pass: true, floor: 1 }],
      ['A112', { action: Action.NO_ACTION, pass: true, floor: 2 }, { action: Action.NO_ACTION, pass: true, floor: 3 }]
    ] as const
    for (const [id, upright, rotated] of expected) {
      expect(Cards.get(id).upright, `${id} upright`).to.eql(upright)
      expect(Cards.get(id).rotated, `${id} rotated`).to.eql(rotated)
    }
  })

  it('builds the exact decks by difficulty', () => {
    const hard = ['A101', 'A102', 'A103', 'A104', 'A105', 'A106', 'A107', 'A108', 'A109', 'A110']
    expect(Cards.getAll(DifficultyLevel.LEVEL_3).map(card => card.id)).to.eql(hard)
    expect(Cards.getAll(DifficultyLevel.LEVEL_2).map(card => card.id)).to.eql([...hard, 'A111'])
    expect(Cards.getAll(DifficultyLevel.LEVEL_1).map(card => card.id)).to.eql([...hard, 'A111', 'A112'])
    expect(() => Cards.getAll(Number('4'))).to.throw('Invalid difficulty level: 4')
    expect(() => Cards.get('X99')).to.throw('No item with key: X99')
  })
})
