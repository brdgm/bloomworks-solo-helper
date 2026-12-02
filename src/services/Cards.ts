import findMandatory from '@brdgm/brdgm-commons/src/util/map/findMandatory'
import Card from './Card'
import Action from './enum/Action'
import DifficultyLevel from './enum/DifficultyLevel'
import FloorSelection from './enum/FloorSelection'
import WindowSelection from './enum/WindowSelection'

/**
 * Lady Pei cards. IDs as printed on the cards: AS01-AS14 starting cards (level 0),
 * A<level><nn> orange-bordered advanced cards of level 1-4.
 */
const cards : Card[] = [
  // Starting cards
  {
    id: 'AS01',
    level: DifficultyLevel.LEVEL_0,
    upright: { action: Action.WINDOW_BOX, pass: true, floor: 1 },
    rotated: { action: Action.WINDOW_BOX, pass: true, floor: 1 }
  },
  {
    id: 'AS02',
    level: DifficultyLevel.LEVEL_0,
    upright: { action: Action.WINDOW_BOX, pass: true, floor: 2 },
    rotated: { action: Action.PLANT, plantCount: 1, pass: true, floor: 2 }
  },
  {
    id: 'AS03',
    level: DifficultyLevel.LEVEL_0,
    upright: { action: Action.WINDOW_BOX, floor: 2 },
    rotated: { action: Action.DELIVERY, floorSelection: FloorSelection.DISCARD, floor: 2 }
  },
  {
    id: 'AS04',
    level: DifficultyLevel.LEVEL_0,
    upright: { action: Action.WINDOW_BOX, temporary: true },
    rotated: { action: Action.DELIVERY, floorSelection: FloorSelection.MAX_VP, pass: true, floor: 2 }
  },
  {
    id: 'AS05',
    level: DifficultyLevel.LEVEL_0,
    upright: { action: Action.PLANT, plantCount: 1, pass: true, floor: 3 },
    rotated: { action: Action.PLANT, plantCount: 1, floor: 4 }
  },
  {
    id: 'AS06',
    level: DifficultyLevel.LEVEL_0,
    upright: { action: Action.PLANT, plantCount: 1, pass: true, floor: 3 },
    rotated: { action: Action.DELIVERY, floorSelection: FloorSelection.DISCARD, pass: true, floor: 4 }
  },
  {
    id: 'AS07',
    level: DifficultyLevel.LEVEL_0,
    upright: { action: Action.PLANT, plantCount: 2, pass: true, floor: 2 },
    rotated: { action: Action.DELIVERY, floorSelection: FloorSelection.DISCARD_PLUS_1, pass: true, floor: 3 }
  },
  {
    id: 'AS08',
    level: DifficultyLevel.LEVEL_0,
    upright: { action: Action.PLANT, plantCount: 2, temporary: true },
    rotated: { action: Action.NO_ACTION, pass: true, floor: 1 }
  },
  {
    id: 'AS09',
    level: DifficultyLevel.LEVEL_0,
    upright: { action: Action.SALE, pass: true, floor: 2 },
    rotated: { action: Action.SALE, pass: true, floor: 3 }
  },
  {
    id: 'AS10',
    level: DifficultyLevel.LEVEL_0,
    upright: { action: Action.PRICE_HIKE, floorSelection: FloorSelection.DISCARD, windowSelection: WindowSelection.LEFT, pass: true, floor: 1 },
    rotated: { action: Action.PRICE_HIKE, floorSelection: FloorSelection.DISCARD_PLUS_1, windowSelection: WindowSelection.LEFT, pass: true, floor: 3 }
  },
  {
    id: 'AS11',
    level: DifficultyLevel.LEVEL_0,
    upright: { action: Action.PRICE_HIKE, floorSelection: FloorSelection.DISCARD, windowSelection: WindowSelection.MIDDLE, floor: 1 },
    rotated: { action: Action.PRICE_HIKE, floorSelection: FloorSelection.DISCARD_PLUS_1, windowSelection: WindowSelection.MIDDLE, floor: 4 }
  },
  {
    id: 'AS12',
    level: DifficultyLevel.LEVEL_0,
    upright: { action: Action.PRICE_HIKE, floorSelection: FloorSelection.DISCARD, windowSelection: WindowSelection.RIGHT, pass: true, floor: 1 },
    rotated: { action: Action.PRICE_HIKE, floorSelection: FloorSelection.DISCARD_PLUS_1, windowSelection: WindowSelection.RIGHT, pass: true, floor: 2 }
  },
  {
    id: 'AS13',
    level: DifficultyLevel.LEVEL_0,
    upright: { action: Action.PLANT, plantCount: 2, temporary: true },
    rotated: { action: Action.PLANT, plantCount: 1, floor: 3 }
  },
  {
    id: 'AS14',
    level: DifficultyLevel.LEVEL_0,
    upright: { action: Action.NO_ACTION, pass: true, floor: 3 },
    rotated: { action: Action.NO_ACTION, pass: true, floor: 5 }
  },
  // Advanced cards (orange-bordered)
  {
    id: 'A101',
    level: DifficultyLevel.LEVEL_1,
    upright: { action: Action.SALE, floor: 3 },
    rotated: { action: Action.SALE, floor: 4 }
  },
  {
    id: 'A102',
    level: DifficultyLevel.LEVEL_1,
    upright: { action: Action.PLANT, plantCount: 1, floor: 2 },
    rotated: { action: Action.PLANT, plantCount: 1, floor: 4 }
  },
  {
    id: 'A201',
    level: DifficultyLevel.LEVEL_2,
    upright: { action: Action.WINDOW_BOX, pass: true, floor: 3 },
    rotated: { action: Action.WINDOW_BOX, floor: 3 }
  },
  {
    id: 'A202',
    level: DifficultyLevel.LEVEL_2,
    upright: { action: Action.PLANT, plantCount: 1, floor: 1 },
    rotated: { action: Action.PLANT, plantCount: 1, floor: 3 }
  },
  {
    id: 'A301',
    level: DifficultyLevel.LEVEL_3,
    upright: { action: Action.TEMPUS_FUGIT, floor: 2 },
    rotated: { action: Action.DELIVERY, floorSelection: FloorSelection.DISCARD, floor: 3 }
  },
  {
    id: 'A302',
    level: DifficultyLevel.LEVEL_3,
    upright: { action: Action.PLANT, plantCount: 1, floor: 2 },
    rotated: { action: Action.PLANT, plantCount: 1, floor: 4 }
  },
  {
    id: 'A401',
    level: DifficultyLevel.LEVEL_4,
    upright: { action: Action.TEMPUS_FUGIT, floor: 4 },
    rotated: { action: Action.DELIVERY, floorSelection: FloorSelection.MAX_VP, floor: 4 }
  }
]

const cardsMap = new Map<string,Card>()
for (const card of cards) {
  cardsMap.set(card.id, card)
}

export default {

  /**
   * Get card by ID
   * @param id ID
   * @returns Card
   */
  get(id: string) : Card {
    return findMandatory(cardsMap, id)
  },

  /**
   * Get all cards of Lady Pei's deck for the given difficulty level:
   * starting cards plus the orange-bordered cards of all levels up to the given level.
   * @param level Difficulty level
   * @returns Cards
   */
  getAll(level: DifficultyLevel) : Card[] {
    return cards.filter(card => card.level <= level)
  }

}
