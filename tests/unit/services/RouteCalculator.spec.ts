import RouteCalculator from '@/services/RouteCalculator'
import Player from '@/services/enum/Player'
import { expect } from 'chai'
import mockState from '../helper/mockState'
import mockRound from '../helper/mockRound'
import mockRoundTurn from '../helper/mockRoundTurn'
import mockBotPersistence from '../helper/mockBotPersistence'
import mockCardDeck from '../helper/mockCardDeck'
import { RoundTurn } from '@/store/state'
import mockFilledWindowStates from '../helper/mockFilledWindowStates'

const deckWithCards = mockBotPersistence({ cardDeck: mockCardDeck({ pile: ['AS01'] }) })
const emptyDeck = mockBotPersistence({ cardDeck: mockCardDeck({ discard: ['AS01'] }) })

function stateWithTurns(round: number, turns: RoundTurn[]) {
  return mockState({ initialBotPersistence: deckWithCards, rounds: [mockRound({ round, turns })] })
}

function turn(round: number, turn: number, player: Player, pass?: boolean) : RoundTurn {
  return mockRoundTurn({ round, turn, player, pass, botPersistence: deckWithCards })
}

describe('services/RouteCalculator', () => {

  describe('getFirstTurnRouteTo', () => {
    it('player starts odd rounds', () => {
      const state = stateWithTurns(1, [])
      expect(new RouteCalculator({round: 1}).getFirstTurnRouteTo(state)).to.eq('/round/1/turn/1/player')
    })

    it('Lady Pei starts even rounds', () => {
      const state = mockState({ rounds: [mockRound({ round: 1, turns: [turn(1, 1, Player.PLAYER, true), turn(1, 2, Player.BOT, true)] })] })
      expect(new RouteCalculator({round: 2}).getFirstTurnRouteTo(state)).to.eq('/round/2/turn/1/bot')
    })

    it('Lady Pei starts with milestone when out of cards', () => {
      const state = mockState({ rounds: [mockRound({ round: 1, turns: [
        turn(1, 1, Player.PLAYER, true),
        mockRoundTurn({ round: 1, turn: 2, player: Player.BOT, pass: true, botPersistence: emptyDeck })
      ] })] })
      expect(new RouteCalculator({round: 2}).getFirstTurnRouteTo(state)).to.eq('/round/2/turn/1/bot/milestone')
    })

    it('no milestone screen when all milestones are claimed', () => {
      const state = mockState({ rounds: [mockRound({ round: 1, turns: [
        turn(1, 1, Player.PLAYER, true),
        mockRoundTurn({ round: 1, turn: 2, player: Player.BOT, pass: true,
            botPersistence: mockBotPersistence({ cardDeck: mockCardDeck({ discard: ['AS01'] }), claimedMilestones: [1, 2, 3, 4, 5] }) })
      ] })] })
      expect(new RouteCalculator({round: 2}).getFirstTurnRouteTo(state)).to.eq('/round/2/turn/1/bot')
    })
  })

  describe('getNextRouteTo', () => {
    it('next turns', () => {
      const testData = [
        { turns: [turn(1, 1, Player.PLAYER)], expected: '/round/1/turn/2/bot' },
        { turns: [turn(1, 1, Player.PLAYER, true)], expected: '/round/1/turn/2/bot' },
        { turns: [turn(1, 1, Player.PLAYER), turn(1, 2, Player.BOT)], expected: '/round/1/turn/3/player' },
        { turns: [turn(1, 1, Player.PLAYER), turn(1, 2, Player.BOT, true)], expected: '/round/1/turn/3/player' },
        { turns: [turn(1, 1, Player.PLAYER), turn(1, 2, Player.BOT, true), turn(1, 3, Player.PLAYER)], expected: '/round/1/turn/4/player' },
        { turns: [turn(1, 1, Player.PLAYER, true), turn(1, 2, Player.BOT)], expected: '/round/1/turn/3/bot' },
        { turns: [turn(1, 1, Player.PLAYER, true), turn(1, 2, Player.BOT, true)], expected: '/round/2/start' },
        { turns: [turn(1, 1, Player.PLAYER), turn(1, 2, Player.BOT, true), turn(1, 3, Player.PLAYER, true)], expected: '/round/2/start' }
      ]
      for (const { turns, expected } of testData) {
        const state = stateWithTurns(1, turns)
        const routeCalculator = new RouteCalculator({round: 1, turn: turns.length})
        expect(routeCalculator.getNextRouteTo(state), JSON.stringify(turns.map(t => [t.player, t.pass]))).to.eq(expected)
      }
    })

    it('next Lady Pei turn with milestone when out of cards', () => {
      const state = stateWithTurns(3, [mockRoundTurn({ round: 3, turn: 1, player: Player.PLAYER, botPersistence: emptyDeck })])
      expect(new RouteCalculator({round: 3, turn: 1}).getNextRouteTo(state)).to.eq('/round/3/turn/2/bot/milestone')
    })

    it('game end after round 12', () => {
      const state = stateWithTurns(12, [turn(12, 1, Player.BOT, true), turn(12, 2, Player.PLAYER, true)])
      expect(new RouteCalculator({round: 12, turn: 2}).getNextRouteTo(state)).to.eq('/round/12/gameEnd/amounts')
    })

    it('early game end when all windowpanes are filled', () => {
      const filled = mockBotPersistence({ cardDeck: mockCardDeck({ pile: ['AS01'] }), windowStates: mockFilledWindowStates() })
      const state = stateWithTurns(5, [turn(5, 1, Player.PLAYER, true),
          mockRoundTurn({ round: 5, turn: 2, player: Player.BOT, pass: true, botPersistence: filled })])
      expect(new RouteCalculator({round: 5, turn: 2}).getNextRouteTo(state)).to.eq('/round/5/gameEnd/amounts')
    })

    it('current turn not stored', () => {
      const state = stateWithTurns(1, [])
      expect(new RouteCalculator({round: 1, turn: 1}).getNextRouteTo(state)).to.eq('')
    })
  })

  describe('getBackRouteTo', () => {
    it('first turn', () => {
      const state = stateWithTurns(2, [])
      expect(new RouteCalculator({round: 2, turn: 1}).getBackRouteTo(state)).to.eq('/round/2/start')
    })

    it('previous turns', () => {
      const testData = [
        { previous: turn(1, 1, Player.PLAYER), expected: '/round/1/turn/1/player' },
        { previous: turn(1, 1, Player.BOT), expected: '/round/1/turn/1/bot' },
        { previous: mockRoundTurn({ round: 1, turn: 1, player: Player.BOT, botMilestone: { floor: 2, afterAction: false } }), expected: '/round/1/turn/1/bot' },
        { previous: mockRoundTurn({ round: 1, turn: 1, player: Player.BOT, botMilestone: { floor: 2, afterAction: true } }), expected: '/round/1/turn/1/bot/milestone' }
      ]
      for (const { previous, expected } of testData) {
        const state = stateWithTurns(1, [previous])
        expect(new RouteCalculator({round: 1, turn: 2}).getBackRouteTo(state), JSON.stringify(previous.botMilestone ?? previous.player)).to.eq(expected)
      }
    })
  })

  it('lastTurnOfRoundRouteTo', () => {
    const state = stateWithTurns(4, [turn(4, 1, Player.BOT), turn(4, 2, Player.PLAYER, true), turn(4, 3, Player.BOT, true)])
    expect(RouteCalculator.lastTurnOfRoundRouteTo(state, 4)).to.eq('/round/4/turn/3/bot')
    expect(RouteCalculator.lastTurnOfRoundRouteTo(state, 5)).to.eq('')
  })
})
