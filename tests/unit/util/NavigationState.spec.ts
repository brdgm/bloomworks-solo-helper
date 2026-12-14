import NavigationState from '@/util/NavigationState'
import Player from '@/services/enum/Player'
import Season from '@/services/enum/Season'
import Action from '@/services/enum/Action'
import Flower from '@/services/enum/Flower'
import { expect } from 'chai'
import mockRouteLocation from '../helper/mockRouteLocation'
import mockState from '../helper/mockState'
import mockRound from '../helper/mockRound'
import mockRoundTurn from '../helper/mockRoundTurn'
import mockCardDeck from '../helper/mockCardDeck'
import mockBotPersistence from '../helper/mockBotPersistence'
import mockBotGarden from '../helper/mockBotGarden'
import { BotPersistence } from '@/store/state'

function botTurnState(botPersistence: BotPersistence) {
  return mockState({ rounds: [
    mockRound({ round: 1, turns: [
      mockRoundTurn({ turn: 1, player: Player.PLAYER, botPersistence })
    ] })
  ] })
}

const botTurnRoute = mockRouteLocation({ name: 'RoundTurnBot', params: { round: '1', turn: '2' } })

describe('util/NavigationState', () => {

  it('player turn', () => {
    const botPersistence = mockBotPersistence({ cardDeck: mockCardDeck({ pile: ['A101'] }) })
    const route = mockRouteLocation({ name: 'RoundTurnPlayer', params: { round: '6', turn: '3' } })
    const state = mockState({ rounds: [
      mockRound({ round: 6, turns: [
        mockRoundTurn({ round: 6, turn: 1, player: Player.BOT }),
        mockRoundTurn({ round: 6, turn: 2, player: Player.PLAYER, botPersistence })
      ] })
    ] })

    const navigationState = new NavigationState(route, state)

    expect(navigationState.round).to.eq(6)
    expect(navigationState.turn).to.eq(3)
    expect(navigationState.player).to.eq(Player.PLAYER)
    expect(navigationState.season).to.eq(Season.WINTER)
    expect(navigationState.year).to.eq(2)
    expect(navigationState.startPlayer).to.eq(Player.BOT)
    expect(navigationState.playerTurnNumber).to.eq(2)
    expect(navigationState.botCard).to.be.undefined
    expect(navigationState.botPersistence.cardDeck.pile.map(item => item.card.id)).to.eql(['A101'])
  })

  it('passed flags', () => {
    const route = mockRouteLocation({ name: 'RoundTurnPlayer', params: { round: '1', turn: '4' } })
    const state = mockState({ rounds: [
      mockRound({ round: 1, turns: [
        mockRoundTurn({ turn: 1, player: Player.PLAYER }),
        mockRoundTurn({ turn: 2, player: Player.BOT, pass: true }),
        mockRoundTurn({ turn: 3, player: Player.PLAYER }),
        mockRoundTurn({ turn: 4, player: Player.PLAYER, pass: true })
      ] })
    ] })

    const navigationState = new NavigationState(route, state)

    expect(navigationState.botPassed).to.be.true
    expect(navigationState.playerPassed).to.be.false
  })

  it('bot turn draws card', () => {
    const state = botTurnState(mockBotPersistence({ cardDeck: mockCardDeck({ pile: ['A103', 'A105'], discard: ['A101'] }) }))

    const navigationState = new NavigationState(botTurnRoute, state)

    expect(navigationState.player).to.eq(Player.BOT)
    expect(navigationState.botCard?.card.id).to.eq('A103')
    expect(navigationState.botPass).to.be.false
    expect(navigationState.botMilestone).to.be.undefined
    expect(navigationState.botPersistence.passCardCount).to.eq(1)
    expect(navigationState.botPersistence.cardDeck.discard.map(item => item.card.id)).to.eql(['A103', 'A101'])
  })

  it('bot turn with PASS banner takes the action', () => {
    const state = botTurnState(mockBotPersistence({ passCardCount: 0, cardDeck: mockCardDeck({ pile: ['A101'] }),
      garden: mockBotGarden({ seasons: [{ season: Season.AUTUMN, flowers: [Flower.RED] }] }) }))

    const navigationState = new NavigationState(botTurnRoute, state)

    expect(navigationState.botPass).to.be.false
    expect(navigationState.botPersistence.passCardCount).to.eq(1)
    expect(navigationState.botAction?.action).to.eq(Action.WINDOW_BOX)
  })

  it('second PASS executes the action, rotates a temporary card and passes', () => {
    const state = botTurnState(mockBotPersistence({ passCardCount: 1, cardDeck: mockCardDeck({ pile: ['A102'] }),
      garden: mockBotGarden({ seasons: [{ season: Season.AUTUMN, flowers: [Flower.RED] }] }) }))

    const navigationState = new NavigationState(botTurnRoute, state)

    expect(navigationState.botPass).to.be.true
    expect(navigationState.botActionFloor).to.be.undefined
    expect(navigationState.botAction?.action).to.eq(Action.WINDOW_BOX)
    expect(navigationState.botPersistence.passCardCount).to.eq(2)
    expect(navigationState.botPersistence.cardDeck.discard[0].rotated).to.be.true
    expect(navigationState.botPersistence.cardDeck.discard[0].card.id).to.eq('A102')
  })

  it('second PASS on a rotated card scores its action before passing', () => {
    const state = botTurnState(mockBotPersistence({ passCardCount: 1,
      cardDeck: mockCardDeck({ pile: [{ id: 'A111', rotated: true }] }),
      garden: mockBotGarden({ seasons: [{ season: Season.AUTUMN, flowers: [Flower.RED] }] }) }))

    const navigationState = new NavigationState(botTurnRoute, state)

    expect(navigationState.botPass).to.be.true
    expect(navigationState.botAction?.action).to.eq(Action.SALE)
    expect(navigationState.botAction?.vp).to.be.greaterThan(0)
    expect(navigationState.botPersistence.vp).to.eq(navigationState.botAction?.vp)
    expect(navigationState.botPersistence.cardDeck.discard[0].rotated).to.be.true
  })

  it('bot turn with temporary card rotates the card', () => {
    const state = botTurnState(mockBotPersistence({ passCardCount: 1,
      cardDeck: mockCardDeck({ pile: ['A111'], discard: ['A105'] }) }))

    const navigationState = new NavigationState(botTurnRoute, state)

    expect(navigationState.botCard?.rotated).to.be.false
    expect(navigationState.botAction?.action).to.eq(Action.PRICE_HIKE)
    expect(navigationState.botActionFloor).to.eq(1)
    expect(navigationState.botPass).to.be.false
    expect(navigationState.botPersistence.passCardCount).to.eq(1)
    expect(navigationState.botPersistence.cardDeck.discard[0].rotated).to.be.true
    expect(navigationState.botPersistence.cardDeck.discard[0].card.id).to.eq('A111')
  })

  it('bot turn with action floor from discard', () => {
    const testData = [
      { card: 'A108', expected: 1 },
      { card: { id: 'A107', rotated: true }, expected: 2 },
      { card: { id: 'A108', rotated: true }, expected: 2 },
      { card: { id: 'A109', rotated: true }, expected: 2 },
      { card: 'A101', expected: undefined }
    ]
    for (const { card, expected } of testData) {
      const state = botTurnState(mockBotPersistence({ cardDeck: mockCardDeck({ pile: [card], discard: ['A105'] }) }))
      const navigationState = new NavigationState(botTurnRoute, state)
      expect(navigationState.botActionFloor, JSON.stringify(card)).to.eq(expected)
    }
  })

  it('bot turn runs out of cards before drawing', () => {
    const state = botTurnState(mockBotPersistence({ claimedMilestones: [1],
        cardDeck: mockCardDeck({ discard: ['A105', 'A101', 'A102', 'A103'] }) }))

    const navigationState = new NavigationState(botTurnRoute, state)

    expect(navigationState.botMilestone).to.eql({ floor: 2, afterAction: false })
    expect(navigationState.botPersistence.claimedMilestones).to.eql([1, 2])
    expect(navigationState.botPersistence.cardDeck.pile).to.have.lengthOf(3)
  })

  it('bot turn runs out of cards with all milestones claimed', () => {
    const state = botTurnState(mockBotPersistence({ claimedMilestones: [1, 2, 3, 4, 5],
        cardDeck: mockCardDeck({ discard: ['A105', 'A101'] }) }))

    const navigationState = new NavigationState(botTurnRoute, state)

    expect(navigationState.botMilestone).to.be.undefined
    expect(navigationState.botCard).to.not.be.undefined
  })

  it('bot turn is reproducible', () => {
    const state = botTurnState(mockBotPersistence({ cardDeck: mockCardDeck({ discard: ['A105', 'A101', 'A102', 'A103', 'A106', 'A107'] }) }))

    const navigationState1 = new NavigationState(botTurnRoute, state)
    const navigationState2 = new NavigationState(botTurnRoute, state)

    expect(navigationState1.botCard).to.eql(navigationState2.botCard)
    expect(navigationState1.botPersistence.toPersistence()).to.eql(navigationState2.botPersistence.toPersistence())
  })

  it('round start resets pass card count from previous round', () => {
    const route = mockRouteLocation({ name: 'RoundStart', params: { round: '2' } })
    const state = mockState({ rounds: [
      mockRound({ round: 1, turns: [
        mockRoundTurn({ turn: 1, player: Player.PLAYER, pass: true }),
        mockRoundTurn({ turn: 2, player: Player.BOT, pass: true, botPersistence: mockBotPersistence({ passCardCount: 2, claimedMilestones: [2] }) })
      ] }),
      mockRound({ round: 2, turns: [
        mockRoundTurn({ round: 2, turn: 1, player: Player.BOT, botPersistence: mockBotPersistence({ passCardCount: 1 }) })
      ] })
    ] })

    const navigationState = new NavigationState(route, state)

    expect(navigationState.player).to.be.undefined
    expect(navigationState.botPersistence.passCardCount).to.eq(0)
    expect(navigationState.botPersistence.claimedMilestones).to.eql([2])
  })

  it('end of game uses state after last turn', () => {
    const route = mockRouteLocation({ name: 'EndOfGame', params: { round: '12' } })
    const state = mockState({ rounds: [
      mockRound({ round: 12, turns: [
        mockRoundTurn({ round: 12, turn: 1, botPersistence: mockBotPersistence({ claimedMilestones: [1] }) }),
        mockRoundTurn({ round: 12, turn: 2, botPersistence: mockBotPersistence({ claimedMilestones: [1, 2] }) })
      ] })
    ] })

    const navigationState = new NavigationState(route, state)

    expect(navigationState.botPersistence.claimedMilestones).to.eql([1, 2])
  })

  it('falls back to initial setup', () => {
    const route = mockRouteLocation({ name: 'RoundTurnPlayer', params: { round: '1', turn: '1' } })
    const state = mockState({ initialBotPersistence: mockBotPersistence({ cardDeck: mockCardDeck({ pile: ['A109'] }) }) })

    const navigationState = new NavigationState(route, state)

    expect(navigationState.botPersistence.cardDeck.pile.map(item => item.card.id)).to.eql(['A109'])
    expect(navigationState.season).to.eq(Season.AUTUMN)
    expect(navigationState.year).to.eq(1)
  })
})
