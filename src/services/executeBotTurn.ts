import { BotMilestoneClaim } from '@/store/state'
import { DeckCard } from './Card'
import BotActions, { BotActionResult } from './BotActions'
import BotPersistenceWrapper from './BotPersistenceWrapper'
import MarketPrices from './MarketPrices'
import Action from './enum/Action'
import FloorSelection from './enum/FloorSelection'
import Season from './enum/Season'
import getCardSide from '@/util/getCardSide'
import getMilestoneClaimFloor from '@/util/getMilestoneClaimFloor'

const TEMPUS_FUGIT_DISCARD_COUNT = 3

/**
 * Draws and resolves one Lady Pei turn, updating the bot and market.
 */
export default function executeBotTurn(bot: BotPersistenceWrapper, market: MarketPrices, season: Season) : BotTurnResult {
  const cardDeck = bot.cardDeck
  let milestone : BotMilestoneClaim|undefined

  const drawReshuffleFloor = cardDeck.draw()
  if (drawReshuffleFloor !== undefined) {
    milestone = claimMilestone(bot, drawReshuffleFloor, false)
  }
  const card = cardDeck.activeCard
  if (!card) {
    throw new Error('No card drawn.')
  }
  const side = getCardSide(card)

  if (side.pass && bot.addPassCard()) {
    cardDeck.discardActiveCard(false)
    return { card, pass: true, milestone }
  }

  const discardFloor = cardDeck.getFloorFromDiscard(false)
  let actionFloor : number|undefined
  if (side.floorSelection == FloorSelection.DISCARD || side.floorSelection == FloorSelection.DISCARD_PLUS_1) {
    actionFloor = cardDeck.getFloorFromDiscard(side.floorSelection == FloorSelection.DISCARD_PLUS_1)
  }
  if (side.action == Action.TEMPUS_FUGIT) {
    const discardReshuffleFloor = cardDeck.discardFromPile(TEMPUS_FUGIT_DISCARD_COUNT)
    if (discardReshuffleFloor !== undefined) {
      milestone = claimMilestone(bot, discardReshuffleFloor, true) ?? milestone
    }
  }
  cardDeck.discardActiveCard(side.temporary ?? false)
  const action = new BotActions(bot, market, season).execute(side, { discardFloor, actionFloor })
  return { card, actionFloor, pass: false, milestone, action }
}

function claimMilestone(bot: BotPersistenceWrapper, floor: number, afterAction: boolean) : BotMilestoneClaim|undefined {
  const claimFloor = getMilestoneClaimFloor(floor, bot.claimedMilestones)
  if (claimFloor === undefined) {
    return undefined
  }
  bot.addClaimedMilestone(claimFloor)
  return { floor: claimFloor, afterAction }
}

export interface BotTurnResult {
  card: DeckCard
  actionFloor?: number
  pass: boolean
  milestone?: BotMilestoneClaim
  action?: BotActionResult
}
