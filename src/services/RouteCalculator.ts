import { RoundTurn, State } from '@/store/state'
import Player from './enum/Player'
import getStartPlayer from '@/util/getStartPlayer'
import getTurnStartPersistence from '@/util/getTurnStartPersistence'
import WindowStates from './WindowStates'

export const MAX_ROUND = 12
const MILESTONE_COUNT = 5

/**
 * Calculates routes for next/back: player and Lady Pei alternate turns until both have passed.
 * Lady Pei's turn has an additional milestone screen if she runs out of cards - before her action
 * if the deck runs out at drawing, after her action if it runs out during Tempus Fugit.
 */
export default class RouteCalculator {

  readonly round : number
  readonly turn : number

  /**
   * @param params Round, and turn (0 or omitted for round start/end of game)
   */
  constructor(params: {round: number, turn?: number}) {
    this.round = params.round
    this.turn = params.turn ?? 0
  }

  /**
   * Route to the first turn of the round.
   */
  public getFirstTurnRouteTo(state: State) : string {
    return RouteCalculator.turnEntryRouteTo(state, this.round, 1, getStartPlayer(this.round))
  }

  /**
   * Route to the next turn after the current turn (which needs to be stored already),
   * or to the next round/end of game if both have passed. The game ends after the 12th season,
   * or at the end of a season if all windowpanes are filled.
   */
  public getNextRouteTo(state: State) : string {
    const turns = getTurns(state, this.round).filter(item => item.turn <= this.turn)
    const currentTurn = turns.find(item => item.turn == this.turn)
    if (!currentTurn) {
      return ''
    }
    const playerPassed = turns.some(item => item.player == Player.PLAYER && item.pass)
    const botPassed = turns.some(item => item.player == Player.BOT && item.pass)
    const otherPlayer = currentTurn.player == Player.PLAYER ? Player.BOT : Player.PLAYER
    const otherPassed = otherPlayer == Player.PLAYER ? playerPassed : botPassed
    const currentPassed = currentTurn.player == Player.PLAYER ? playerPassed : botPassed
    if (!otherPassed) {
      return RouteCalculator.turnEntryRouteTo(state, this.round, this.turn + 1, otherPlayer)
    }
    if (!currentPassed) {
      return RouteCalculator.turnEntryRouteTo(state, this.round, this.turn + 1, currentTurn.player)
    }
    if (this.round >= MAX_ROUND || WindowStates.fromPersistence(currentTurn.botPersistence.windowStates).isAllWindowpanesFilled()) {
      return `/round/${this.round}/gameEnd/amounts`
    }
    return `/round/${this.round + 1}/start`
  }

  /**
   * Route to the last screen of the previous turn, or to the round start in the first turn.
   */
  public getBackRouteTo(state: State) : string {
    if (this.turn <= 1) {
      return `/round/${this.round}/start`
    }
    const previousTurn = getTurns(state, this.round).find(item => item.turn == this.turn - 1)
    return RouteCalculator.turnLastRouteTo(previousTurn)
  }

  /**
   * Route to the last screen of the last turn of the previous round (from round start), or of the current round (from end of game).
   */
  public static lastTurnOfRoundRouteTo(state: State, round: number) : string {
    const lastTurn = getTurns(state, round).toSorted((a, b) => b.turn - a.turn)[0]
    return RouteCalculator.turnLastRouteTo(lastTurn)
  }

  public static botActionRouteTo(round: number, turn: number) : string {
    return `/round/${round}/turn/${turn}/bot`
  }

  public static botMilestoneRouteTo(round: number, turn: number) : string {
    return `/round/${round}/turn/${turn}/bot/milestone`
  }

  /**
   * First screen of a turn - for Lady Pei the milestone screen if she runs out of cards when drawing.
   */
  private static turnEntryRouteTo(state: State, round: number, turn: number, player: Player) : string {
    if (player == Player.PLAYER) {
      return `/round/${round}/turn/${turn}/player`
    }
    const { botPersistence } = getTurnStartPersistence(state, round, turn)
    const milestoneBeforeAction = botPersistence.cardDeck.pile.length == 0
        && botPersistence.claimedMilestones.length < MILESTONE_COUNT
    if (milestoneBeforeAction) {
      return RouteCalculator.botMilestoneRouteTo(round, turn)
    }
    return RouteCalculator.botActionRouteTo(round, turn)
  }

  /**
   * Last screen of a stored turn - for Lady Pei the milestone screen if she claimed a milestone after her action.
   */
  private static turnLastRouteTo(turn?: RoundTurn) : string {
    if (!turn) {
      return ''
    }
    if (turn.player == Player.PLAYER) {
      return `/round/${turn.round}/turn/${turn.turn}/player`
    }
    if (turn.botMilestone?.afterAction) {
      return RouteCalculator.botMilestoneRouteTo(turn.round, turn.turn)
    }
    return RouteCalculator.botActionRouteTo(turn.round, turn.turn)
  }

}

function getTurns(state: State, round: number) : RoundTurn[] {
  return state.rounds.find(item => item.round == round)?.turns ?? []
}
