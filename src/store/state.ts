import { defineStore } from 'pinia'
import { name } from '@/../package.json'
import Player from '@/services/enum/Player'
import PlayerColor from '@/services/enum/PlayerColor'
import Flower from '@/services/enum/Flower'
import Season from '@/services/enum/Season'
import WindowSelection from '@/services/enum/WindowSelection'
import DifficultyLevel from '@/services/enum/DifficultyLevel'
import Job from '@/services/enum/Job'
import Action from '@/services/enum/Action'

export const useStateStore = defineStore(`${name}.state`, {
  state: () => {
    return {
      language: 'en',
      baseFontSize: 1,
      setup: {
        difficultyLevel: DifficultyLevel.LEVEL_1,
        playerColor: PlayerColor.WHITE,
        botColor: PlayerColor.DARK_BLUE
      },
      rounds: [],
      finalScoringAmount: undefined,
      gameStatsSend: false,
      gameStartedAt: undefined
    } as State
  },
  actions: {
    resetGame() {
      this.rounds = []
      this.setup.milestoneSeasonOrder = undefined
      this.setup.initialBotPersistence = undefined
      this.setup.startingMoney = undefined
      this.finalScoringAmount = undefined
      this.gameStatsSend = false
      this.gameStartedAt = undefined
    },
    /**
     * Stores the turn. Removes all later turns and rounds, so going back and changing a decision recalculates the future.
     */
    storeRoundTurn(roundTurn : RoundTurn) : void {
      this.rounds = this.rounds.filter(item => item.round <= roundTurn.round)
      let round = this.rounds.find(item => item.round == roundTurn.round)
      if (!round) {
        round = { round: roundTurn.round, turns: [] }
        this.rounds.push(round)
      }
      round.turns = round.turns.filter(item => item.turn < roundTurn.turn)
      round.turns.push(roundTurn)
    },
    /**
     * Resets a running game that was persisted by an older app version with the obsolete solo mode
     * or the obsolete market model (prices instead of tokens per row).
     * @returns true if the state was reset
     */
    resetOutdatedState() : boolean {
      if ('botMode' in this.setup || 'initialMarketPrices' in this.setup) {
        this.resetGame()
        this.setup = {
          difficultyLevel: DifficultyLevel.LEVEL_1,
          playerColor: this.setup.playerColor ?? PlayerColor.WHITE,
          botColor: this.setup.botColor ?? PlayerColor.DARK_BLUE,
          debugMode: this.setup.debugMode
        }
        this.finalScoringAmount = undefined
        return true
      }
      if (this.finalScoringAmount && 'scoreTrackVP' in this.finalScoringAmount) {
        // end of game amounts of an older app version: only re-enter the amounts
        this.finalScoringAmount = undefined
      }
      return false
    }
  },
  persist: true
})

export interface State {
  language: string
  baseFontSize: number
  setup: Setup
  rounds: Round[]
  finalScoringAmount?: FinalScoringAmount
  gameStatsSend?: boolean
  gameStartedAt?: number
}
export interface Setup {
  difficultyLevel: DifficultyLevel
  /** undefined = no job ("No Jobs" variant) */
  job?: Job
  /** Player's starting money saved at game start, absent for games started before tracking was added. */
  startingMoney?: number
  playerColor: PlayerColor
  botColor: PlayerColor
  milestoneSeasonOrder?: Season[]
  initialBotPersistence?: BotPersistence
  debugMode?: boolean
}

export interface Round {
  round: number
  turns: RoundTurn[]
}

export interface RoundTurn {
  round: number
  turn: number
  player: Player
  pass?: boolean
  market: MarketColumn[]
  botPersistence: BotPersistence
  botMilestone?: BotMilestoneClaim
  /** Lady Pei's resolved action and the VP gained (statistics) */
  botAction?: BotActionVP
}

export interface BotActionVP {
  action: Action
  vp: number
}

export interface BotMilestoneClaim {
  floor: number
  /** true if claimed during the card action (Tempus Fugit), false if claimed before drawing the card */
  afterAction: boolean
}

/**
 * Flower market column of one flower color.
 */
export interface MarketColumn {
  flower: Flower
  /** Flower tokens in the column (0-8), filled from the top row ($10) downwards */
  tokens: number
}

export interface BotPersistence {
  cardDeck: CardDeckPersistence
  /** PASS cards drawn this season (2 = Lady Pei passed) */
  passCardCount: number
  /** Pei Priority: flower colors, highest first (tie breaks) */
  priority: Flower[]
  /** VP gained by Lady Pei's actions */
  vp: number
  garden: GardenSeason[]
  /** Floors of the claimed milestones */
  claimedMilestones: number[]
  windowStates: WindowState[]
  reputationAwardTokens: ReputationAwardToken[]
}

export interface GardenSeason {
  season: Season
  flowers: Flower[]
  bigExtension: number
  smallExtensions: number
}

export interface CardDeckPersistence {
  pile: DeckCardPersistence[]
  discard: DeckCardPersistence[]
  /** Seed for the next reshuffle */
  seed: number
}

export interface DeckCardPersistence {
  id: string
  rotated: boolean
}

export interface WindowState {
  floor: number
  windowSelection: WindowSelection
  flowers: Flower[]
  deliveries: Player[]
}

export interface ReputationAwardToken {
  floor: number
  count: number
}

export interface FinalScoringAmount {
  playerScoreTrackVP?: number
  /** Milestone VP of player and Lady Pei */
  milestonesVP: (number|undefined)[]
  /** Player's VP of the reputation award per floor 1-4 */
  playerReputationAwardVP: (number|undefined)[]
  /** Player with the majority of tokens per floor 1-4 (undefined = tie or nobody) */
  reputationAwardsWon: (Player|undefined)[]
  playerFloricultureSteps: Partial<Record<Flower, number>>
  playerGardenExtensionsSmall?: number
  playerGardenExtensionsLarge?: number
  playerBoosts?: number
  playerLeftoverMoney?: number
}
