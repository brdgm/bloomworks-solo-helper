import findMandatory from '@brdgm/brdgm-commons/src/util/map/findMandatory'
import Card from './Card'
import Action from './enum/Action'
import DifficultyLevel from './enum/DifficultyLevel'
import FloorSelection from './enum/FloorSelection'
import WindowSelection from './enum/WindowSelection'

/** Lady Pei's Chris v2.1 cards, identified by their printed IDs. */
const cards : Card[] = [
  {
    id: 'A101', level: DifficultyLevel.LEVEL_3,
    upright: { action: Action.WINDOW_BOX, pass: true, floor: 1 },
    rotated: { action: Action.WINDOW_BOX, pass: true, floor: 2 }
  },
  {
    id: 'A102', level: DifficultyLevel.LEVEL_3,
    upright: { action: Action.WINDOW_BOX, temporary: true, pass: true },
    rotated: { action: Action.DELIVERY, floorSelection: FloorSelection.DISCARD, floor: 1 }
  },
  {
    id: 'A103', level: DifficultyLevel.LEVEL_3,
    upright: { action: Action.WINDOW_BOX, pass: true, floor: 1 },
    rotated: { action: Action.DELIVERY, floorSelection: FloorSelection.DISCARD, pass: true, floor: 3 }
  },
  {
    id: 'A104', level: DifficultyLevel.LEVEL_3,
    upright: { action: Action.DELIVERY, floorSelection: FloorSelection.DISCARD, pass: true, floor: 2 },
    rotated: { action: Action.DELIVERY, floorSelection: FloorSelection.DISCARD_PLUS_1, pass: true, floor: 4 }
  },
  {
    id: 'A105', level: DifficultyLevel.LEVEL_3,
    upright: { action: Action.PLANT, plantCount: 2, pass: true, floor: 1 },
    rotated: { action: Action.PLANT, plantCount: 1, pass: true, floor: 3 }
  },
  {
    id: 'A106', level: DifficultyLevel.LEVEL_3,
    upright: { action: Action.PLANT, plantCount: 2, pass: true, floor: 2 },
    rotated: { action: Action.PLANT, plantCount: 1, pass: true, floor: 4 }
  },
  {
    id: 'A107', level: DifficultyLevel.LEVEL_3,
    upright: { action: Action.PRICE_HIKE, floorSelection: FloorSelection.DISCARD, windowSelection: WindowSelection.LEFT, temporary: true },
    rotated: { action: Action.PRICE_HIKE, floorSelection: FloorSelection.DISCARD_PLUS_1, windowSelection: WindowSelection.LEFT, floor: 1 }
  },
  {
    id: 'A108', level: DifficultyLevel.LEVEL_3,
    upright: { action: Action.PRICE_HIKE, floorSelection: FloorSelection.DISCARD, windowSelection: WindowSelection.MIDDLE, floor: 1 },
    rotated: { action: Action.PRICE_HIKE, floorSelection: FloorSelection.DISCARD_PLUS_1, windowSelection: WindowSelection.MIDDLE, floor: 2 }
  },
  {
    id: 'A109', level: DifficultyLevel.LEVEL_3,
    upright: { action: Action.PRICE_HIKE, floorSelection: FloorSelection.DISCARD, windowSelection: WindowSelection.RIGHT, floor: 3 },
    rotated: { action: Action.PRICE_HIKE, floorSelection: FloorSelection.DISCARD_PLUS_1, windowSelection: WindowSelection.RIGHT, floor: 5 }
  },
  {
    id: 'A110', level: DifficultyLevel.LEVEL_3,
    upright: { action: Action.NO_ACTION, temporary: true, pass: true },
    rotated: { action: Action.SALE, floor: 3 }
  },
  {
    id: 'A111', level: DifficultyLevel.LEVEL_2,
    upright: { action: Action.PRICE_HIKE, floorSelection: FloorSelection.DISCARD, windowSelection: WindowSelection.LEFT, temporary: true },
    rotated: { action: Action.SALE, pass: true, floor: 1 }
  },
  {
    id: 'A112', level: DifficultyLevel.LEVEL_1,
    upright: { action: Action.NO_ACTION, pass: true, floor: 2 },
    rotated: { action: Action.NO_ACTION, pass: true, floor: 3 }
  }
]

const cardsMap = new Map(cards.map(card => [card.id, card]))

export default {
  get(id: string) : Card {
    return findMandatory(cardsMap, id)
  },
  /** Hard uses the base deck; Medium and Easy add one and two cards respectively. */
  getAll(level: DifficultyLevel) : Card[] {
    if (level !== DifficultyLevel.LEVEL_1 && level !== DifficultyLevel.LEVEL_2 && level !== DifficultyLevel.LEVEL_3) {
      throw new Error(`Invalid difficulty level: ${level}`)
    }
    return cards.filter(card => card.level >= level)
  }
}
