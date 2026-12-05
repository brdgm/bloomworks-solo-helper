import getBotRoundTurn from '@/util/getBotRoundTurn'
import NavigationState from '@/util/NavigationState'
import Player from '@/services/enum/Player'
import { expect } from 'chai'
import mockRouteLocation from '../helper/mockRouteLocation'
import mockState from '../helper/mockState'
import mockBotPersistence from '../helper/mockBotPersistence'
import mockCardDeck from '../helper/mockCardDeck'

describe('util/getBotRoundTurn', () => {
  it('stores pass and milestone claim', () => {
    const route = mockRouteLocation({ name: 'RoundTurnBot', params: { round: '1', turn: '1' } })
    const state = mockState({ initialBotPersistence: mockBotPersistence({ passCardCount: 2,
        cardDeck: mockCardDeck({ discard: [{ id: 'AS14', rotated: true }, 'AS01', 'AS02'] }) }) })
    const navigationState = new NavigationState(route, state)

    const roundTurn = getBotRoundTurn(navigationState)

    expect(roundTurn.round).to.eq(1)
    expect(roundTurn.turn).to.eq(1)
    expect(roundTurn.player).to.eq(Player.BOT)
    expect(roundTurn.pass).to.be.true
    expect(roundTurn.botMilestone).to.eql({ floor: 5, afterAction: false })
    expect(roundTurn.botPersistence.passCardCount).to.eq(3)
    expect(roundTurn.botAction).to.be.undefined
  })

  it('no pass and milestone', () => {
    const route = mockRouteLocation({ name: 'RoundTurnBot', params: { round: '1', turn: '1' } })
    const state = mockState({ initialBotPersistence: mockBotPersistence({ cardDeck: mockCardDeck({ pile: ['AS03'] }) }) })
    const navigationState = new NavigationState(route, state)

    const roundTurn = getBotRoundTurn(navigationState)

    expect(roundTurn.pass).to.be.undefined
    expect(roundTurn.botMilestone).to.be.undefined
    expect(navigationState.botAction).not.to.be.undefined
    expect(roundTurn.botAction).to.eql({ action: navigationState.botAction?.action, vp: navigationState.botAction?.vp })
  })
})
