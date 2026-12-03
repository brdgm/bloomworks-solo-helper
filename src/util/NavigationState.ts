import { BotMilestoneClaim, RoundTurn, State } from '@/store/state'
import { RouteLocation } from 'vue-router'
import getIntRouteParam from '@brdgm/brdgm-commons/src/util/router/getIntRouteParam'
import Season from '@/services/enum/Season'
import MarketPrices from '@/services/MarketPrices'
import Player from '@/services/enum/Player'
import BotPersistenceWrapper from '@/services/BotPersistenceWrapper'
import { CardSide, DeckCard } from '@/services/Card'
import Action from '@/services/enum/Action'
import FloorSelection from '@/services/enum/FloorSelection'
import getCardSide from './getCardSide'
import getMilestoneClaimFloor from './getMilestoneClaimFloor'
import getRoundSeason from './getRoundSeason'
import getStartPlayer from './getStartPlayer'
import getTurnStartPersistence from './getTurnStartPersistence'
import BotActions, { BotActionResult } from '@/services/BotActions'

const BOT_ROUTE_NAMES = new Set(['RoundTurnBot', 'RoundTurnBotMilestone'])
const END_OF_GAME_ROUTE_NAMES = new Set(['EndOfGameAmounts', 'EndOfGame'])
const TEMPUS_FUGIT_DISCARD_COUNT = 3

/**
 * Navigation state of the current route: restores market and Lady Pei's state from the previous turn
 * and executes Lady Pei's deterministic card draw in her turns.
 */
export default class NavigationState {

  readonly round : number
  readonly turn : number
  readonly player? : Player
  readonly season : Season
  readonly year : number
  readonly startPlayer : Player

  /** Player has passed before this turn */
  readonly playerPassed : boolean
  /** Lady Pei has passed before this turn */
  readonly botPassed : boolean
  /** Number of the current turn of this player in the round */
  readonly playerTurnNumber : number

  readonly marketPrices : MarketPrices
  readonly botPersistence : BotPersistenceWrapper

  /** Lady Pei's drawn card in her turn (orientation as drawn) */
  readonly botCard? : DeckCard
  /** Floor for ? / ?+1 of the drawn card's action (from the discard pile before the card is discarded) */
  readonly botActionFloor? : number
  /** Lady Pei passes in this turn (third PASS card) instead of taking the action */
  readonly botPass : boolean = false
  /** Milestone claimed by Lady Pei in this turn because she ran out of cards */
  readonly botMilestone? : BotMilestoneClaim
  /** Lady Pei's resolved action in this turn (undefined if she passes) */
  readonly botAction? : BotActionResult

  constructor(route: RouteLocation, state: State) {
    this.round = getIntRouteParam(route, 'round')
    this.turn = getIntRouteParam(route, 'turn')
    const routeName = String(route.name)
    if (BOT_ROUTE_NAMES.has(routeName)) {
      this.player = Player.BOT
    }
    else if (routeName == 'RoundTurnPlayer') {
      this.player = Player.PLAYER
    }
    const { season, year } = getRoundSeason(this.round)
    this.season = season
    this.year = year
    this.startPlayer = getStartPlayer(this.round)

    const previousTurns = getPreviousTurns(state, this.round, this.turn)
    this.playerPassed = previousTurns.some(item => item.player == Player.PLAYER && item.pass)
    this.botPassed = previousTurns.some(item => item.player == Player.BOT && item.pass)
    this.playerTurnNumber = previousTurns.filter(item => item.player == this.player).length + 1

    const persistenceTurn = END_OF_GAME_ROUTE_NAMES.has(routeName) ? Infinity : this.turn
    const { market, botPersistence } = getTurnStartPersistence(state, this.round, persistenceTurn)
    this.marketPrices = MarketPrices.fromPersistence(market)
    this.botPersistence = BotPersistenceWrapper.fromPersistence(botPersistence)

    if (this.player == Player.BOT && !this.botPassed) {
      const botTurn = this.executeBotTurn()
      this.botCard = botTurn.card
      this.botActionFloor = botTurn.actionFloor
      this.botPass = botTurn.pass
      this.botMilestone = botTurn.milestone
      this.botAction = botTurn.action
    }
  }

  /**
   * Active side of Lady Pei's drawn card.
   */
  get botCardSide() : CardSide|undefined {
    return this.botCard ? getCardSide(this.botCard) : undefined
  }

  /**
   * Lady Pei's turn: draw a card (running out of cards: claim milestone), move the pass marker for a PASS banner
   * and pass on the third one, otherwise resolve the action (incl. Tempus Fugit discards) and discard the card.
   */
  private executeBotTurn() : BotTurnResult {
    const cardDeck = this.botPersistence.cardDeck
    let milestone : BotMilestoneClaim|undefined

    const drawReshuffleFloor = cardDeck.draw()
    if (drawReshuffleFloor !== undefined) {
      milestone = this.claimMilestone(drawReshuffleFloor, false)
    }
    const card = cardDeck.activeCard
    if (!card) {
      throw new Error('No card drawn.')
    }
    const side = getCardSide(card)

    if (side.pass && this.botPersistence.addPassCard()) {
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
        milestone = this.claimMilestone(discardReshuffleFloor, true) ?? milestone
      }
    }
    cardDeck.discardActiveCard(side.temporary ?? false)
    const action = new BotActions(this.botPersistence, this.marketPrices, this.season)
        .execute(side, { discardFloor, actionFloor })
    return { card, actionFloor, pass: false, milestone, action }
  }

  private claimMilestone(floor: number, afterAction: boolean) : BotMilestoneClaim|undefined {
    const claimFloor = getMilestoneClaimFloor(floor, this.botPersistence.claimedMilestones)
    if (claimFloor === undefined) {
      return undefined
    }
    this.botPersistence.addClaimedMilestone(claimFloor)
    return { floor: claimFloor, afterAction }
  }

}

/**
 * Get turns of the round before the given turn.
 */
function getPreviousTurns(state: State, round: number, turn: number) : RoundTurn[] {
  return state.rounds.find(item => item.round == round)?.turns
    .filter(item => item.turn < turn) ?? []
}

interface BotTurnResult {
  card: DeckCard
  actionFloor?: number
  pass: boolean
  milestone?: BotMilestoneClaim
  action?: BotActionResult
}
