import BotPersistenceWrapper from '@/services/BotPersistenceWrapper'
import ReputationAwardTokens from '@/services/ReputationAwardTokens'
import WindowStates from '@/services/WindowStates'
import Flower from '@/services/enum/Flower'
import { expect } from 'chai'
import mockBotGarden from '../helper/mockBotGarden'
import mockCardDeck from '../helper/mockCardDeck'
import mockBotPersistence from '../helper/mockBotPersistence'

const PRIORITY = [Flower.ORANGE, Flower.BLUE, Flower.YELLOW, Flower.PURPLE, Flower.RED]

function newWrapper(params: { passCardCount?: number, claimedMilestones?: number[] }) : BotPersistenceWrapper {
  return new BotPersistenceWrapper({
    cardDeck: mockCardDeck(),
    passCardCount: params.passCardCount ?? 0,
    priority: PRIORITY,
    vp: 0,
    garden: mockBotGarden(),
    claimedMilestones: params.claimedMilestones ?? [],
    windowStates: WindowStates.new(),
    reputationAwardTokens: ReputationAwardTokens.new()
  })
}

describe('services/BotPersistenceWrapper', () => {

  it('addPassCard', () => {
    const wrapper = newWrapper({ passCardCount: 1 })

    expect(wrapper.addPassCard()).to.be.false
    expect(wrapper.passCardCount).to.eq(2)
    expect(wrapper.addPassCard()).to.be.true
    expect(wrapper.passCardCount).to.eq(3)
  })

  it('addClaimedMilestone', () => {
    const wrapper = newWrapper({ claimedMilestones: [2] })

    wrapper.addClaimedMilestone(5)

    expect(wrapper.claimedMilestones).to.eql([2, 5])
  })

  it('addVP', () => {
    const wrapper = newWrapper({})

    wrapper.addVP(10)
    wrapper.addVP(5)

    expect(wrapper.vp).to.eq(15)
  })

  it('persistence', () => {
    const persistence = mockBotPersistence({
      cardDeck: mockCardDeck({ pile: ['A101'], discard: [{ id: 'A102', rotated: true }] }),
      passCardCount: 2,
      priority: PRIORITY,
      vp: 12,
      claimedMilestones: [3]
    })

    const wrapper = BotPersistenceWrapper.fromPersistence(persistence)

    expect(wrapper.toPersistence()).to.eql(persistence)
  })

  it('toPersistence returns deep clone', () => {
    const wrapper = newWrapper({ claimedMilestones: [1] })

    const persistence = wrapper.toPersistence()
    persistence.claimedMilestones.push(2)
    persistence.priority.push(Flower.RED)

    expect(wrapper.claimedMilestones).to.eql([1])
    expect(wrapper.priority).to.eql(PRIORITY)
  })
})
