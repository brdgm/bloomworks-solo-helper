/**
 * How the floor of a card action is selected: "?" (floor of the top card of the discard pile),
 * "?+1" (that floor +1, max 5) or "Max VP" (delivery with most matching flowers on any floor).
 */
enum FloorSelection {
  DISCARD = 'discard',
  DISCARD_PLUS_1 = 'discard-plus-1',
  MAX_VP = 'max-vp'
}
export default FloorSelection
