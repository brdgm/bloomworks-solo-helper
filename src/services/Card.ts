import Action from './enum/Action'
import DifficultyLevel from './enum/DifficultyLevel'
import FloorSelection from './enum/FloorSelection'
import WindowSelection from './enum/WindowSelection'

/**
 * Lady Pei card. Each card has two sides on the same face, rotated by 180 degrees against each other:
 * the upright side (readable when the blue banner is at the top) and the rotated side.
 */
export default interface Card {
  id: string
  level: DifficultyLevel
  upright: CardSide
  rotated: CardSide
}

/**
 * Card in Lady Pei's deck with its orientation (rotated = blue banner at the bottom).
 */
export interface DeckCard {
  card: Card
  rotated: boolean
}

/**
 * One side of a Lady Pei card.
 */
export interface CardSide {
  action: Action
  /** PASS banner */
  pass?: boolean
  /** Floor printed on the edge of the side */
  floor?: number
  /** Temporary card (↪): rotated by 180 degrees after it was played */
  temporary?: boolean
  /** Plant X: number of flowers */
  plantCount?: number
  /** Delivery / Price Hike: ?, ?+1 or Max VP */
  floorSelection?: FloorSelection
  /** Price Hike: L, M or R window */
  windowSelection?: WindowSelection
}
