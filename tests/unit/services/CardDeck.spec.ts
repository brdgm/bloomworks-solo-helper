import CardDeck from '@/services/CardDeck'
import DifficultyLevel from '@/services/enum/DifficultyLevel'
import { expect } from 'chai'
import mockCardDeck from '../helper/mockCardDeck'

describe('services/CardDeck', () => {
  it('new', () => {
    const deck = CardDeck.new(DifficultyLevel.LEVEL_2)

    expect(deck.pile).to.have.lengthOf(18)
    expect(deck.pile.filter(item => item.rotated)).to.have.lengthOf(0)
    expect(deck.discard).to.have.lengthOf(0)
    expect(deck.activeCard).to.be.undefined
  })

  it('draw and discard', () => {
    const deck = mockCardDeck({ pile: ['AS01', 'AS02'], discard: ['AS03'] })

    expect(deck.draw()).to.be.undefined
    expect(deck.activeCard?.card.id).to.eq('AS01')
    expect(deck.pile.map(item => item.card.id)).to.eql(['AS02'])

    deck.discardActiveCard(false)
    expect(deck.activeCard).to.be.undefined
    expect(deck.discard.map(item => item.card.id)).to.eql(['AS01', 'AS03'])
    expect(deck.discard[0].rotated).to.be.false
  })

  it('discard temporary card rotated', () => {
    const deck = mockCardDeck({ pile: ['AS04'] })

    deck.draw()
    deck.discardActiveCard(true)

    expect(deck.discard[0].rotated).to.be.true
  })

  it('draw with active card not discarded', () => {
    const deck = mockCardDeck({ pile: ['AS01', 'AS02'] })
    deck.draw()

    expect(() => deck.draw()).to.throw('Active card is not discarded yet.')
  })

  it('getFloorFromDiscard', () => {
    const testData = [
      { discard: [], plusOne: false, expected: 1 },
      { discard: [], plusOne: true, expected: 1 },
      { discard: ['AS05'], plusOne: false, expected: 3 },
      { discard: ['AS05'], plusOne: true, expected: 4 },
      { discard: [{ id: 'AS14', rotated: true }], plusOne: true, expected: 5 },
      { discard: ['AS04', 'AS05'], plusOne: false, expected: 1 }
    ]
    for (const { discard, plusOne, expected } of testData) {
      const deck = mockCardDeck({ discard })
      expect(deck.getFloorFromDiscard(plusOne), `${JSON.stringify(discard)} ${plusOne}`).to.eq(expected)
    }
  })

  it('draw with empty pile runs out of cards', () => {
    const deck = mockCardDeck({
      discard: [{ id: 'AS06', rotated: true }, 'AS01', 'AS02', { id: 'AS09', rotated: true }, 'AS03'],
      seed: 7
    })

    const reshuffleFloor = deck.draw()

    expect(reshuffleFloor).to.eq(4)
    expect(deck.discard).to.have.lengthOf(0)
    const allCards = [deck.activeCard, ...deck.pile]
    expect(allCards).to.have.lengthOf(5)
    const rotatedIds = allCards.filter(item => item?.rotated).map(item => item?.card.id).toSorted((a, b) => (a ?? '').localeCompare(b ?? ''))
    expect(rotatedIds).to.eql(['AS01', 'AS02', 'AS06', 'AS09'])
    expect(deck.toPersistence().seed).to.not.eq(7)
  })

  it('reshuffle is reproducible with the same seed', () => {
    const discard = ['AS01', 'AS02', 'AS03', 'AS05', 'AS06', 'AS07', 'AS09', 'AS10']
    const deck1 = mockCardDeck({ discard, seed: 123 })
    const deck2 = mockCardDeck({ discard, seed: 123 })

    deck1.draw()
    deck2.draw()

    expect(deck1.toPersistence()).to.eql(deck2.toPersistence())
    expect(deck1.activeCard).to.eql(deck2.activeCard)
  })

  it('discardFromPile', () => {
    const deck = mockCardDeck({ pile: ['AS01', 'AS02', 'AS03', 'AS05'], discard: ['AS06'] })

    expect(deck.discardFromPile(3)).to.be.undefined
    expect(deck.pile.map(item => item.card.id)).to.eql(['AS05'])
    expect(deck.discard.map(item => item.card.id)).to.eql(['AS03', 'AS02', 'AS01', 'AS06'])
  })

  it('discardFromPile runs out of cards', () => {
    const deck = mockCardDeck({ pile: ['AS01'], discard: ['AS05', 'AS06', 'AS07'] })

    const reshuffleFloor = deck.discardFromPile(3)

    expect(reshuffleFloor).to.eq(1)
    expect(deck.pile).to.have.lengthOf(2)
    expect(deck.discard).to.have.lengthOf(2)
  })

  it('persistence', () => {
    const persistence = {
      pile: [{ id: 'AS01', rotated: false }, { id: 'A401', rotated: true }],
      discard: [{ id: 'AS13', rotated: true }],
      seed: 99
    }

    expect(CardDeck.fromPersistence(persistence).toPersistence()).to.eql(persistence)
  })
})
