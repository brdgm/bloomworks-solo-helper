import BotPersistenceWrapper from '@/services/BotPersistenceWrapper'
import BillboardMarkers from '@/services/BillboardMarkers'
import WindowStates from '@/services/WindowStates'
import Flower from '@/services/enum/Flower'
import { expect } from 'chai'
import mockBotGarden from '../helper/mockBotGarden'
import mockCardDeck from '../helper/mockCardDeck'
import mockBotPersistence from '../helper/mockBotPersistence'

describe('services/BotPersistenceWrapper', () => {

  it('addPassCard', () => {
    const wrapper = new BotPersistenceWrapper(mockCardDeck(), 1, mockBotGarden(), [], WindowStates.new(), BillboardMarkers.new())

    expect(wrapper.addPassCard()).to.be.false
    expect(wrapper.passCardCount).to.eq(2)
    expect(wrapper.addPassCard()).to.be.true
    expect(wrapper.passCardCount).to.eq(3)
  })

  it('addClaimedMilestone', () => {
    const wrapper = new BotPersistenceWrapper(mockCardDeck(), 0, mockBotGarden(), [2], WindowStates.new(), BillboardMarkers.new())

    wrapper.addClaimedMilestone(5)

    expect(wrapper.claimedMilestones).to.eql([2, 5])
  })

  it('persistence', () => {
    const persistence = mockBotPersistence({
      cardDeck: mockCardDeck({ pile: ['AS01'], discard: [{ id: 'AS02', rotated: true }] }),
      passCardCount: 2,
      claimedMilestones: [3]
    })
    const flowerOrder = [Flower.ORANGE, Flower.BLUE, Flower.YELLOW, Flower.PURPLE, Flower.RED]

    const wrapper = BotPersistenceWrapper.fromPersistence(persistence, flowerOrder)

    expect(wrapper.toPersistence()).to.eql(persistence)
  })

  it('toPersistence returns deep clone', () => {
    const wrapper = new BotPersistenceWrapper(mockCardDeck(), 0, mockBotGarden(), [1], WindowStates.new(), BillboardMarkers.new())

    const persistence = wrapper.toPersistence()
    persistence.claimedMilestones.push(2)

    expect(wrapper.claimedMilestones).to.eql([1])
  })
})
