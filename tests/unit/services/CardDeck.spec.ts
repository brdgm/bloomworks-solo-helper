import CardDeck from '@/services/CardDeck'
import DifficultyLevel from '@/services/enum/DifficultyLevel'
import { expect } from 'chai'
import mockCardDeck from '../helper/mockCardDeck'

describe('services/CardDeck', () => {
  it('new', () => {
    const deck = CardDeck.new(DifficultyLevel.LEVEL_3)

    expect(deck.pile).to.have.lengthOf(10)
    expect(deck.pile.filter(item => item.rotated)).to.have.lengthOf(0)
    expect(deck.discard).to.have.lengthOf(0)
    expect(deck.activeCard).to.be.undefined
  })

  it('draw and discard', () => {
    const deck = mockCardDeck({ pile: ['A101', 'A102'], discard: ['A103'] })

    expect(deck.draw()).to.be.undefined
    expect(deck.activeCard?.card.id).to.eq('A101')
    expect(deck.pile.map(item => item.card.id)).to.eql(['A102'])

    deck.discardActiveCard(false)
    expect(deck.activeCard).to.be.undefined
    expect(deck.discard.map(item => item.card.id)).to.eql(['A101', 'A103'])
    expect(deck.discard[0].rotated).to.be.false
  })

  it('discard temporary card rotated', () => {
    const deck = mockCardDeck({ pile: ['A104'] })

    deck.draw()
    deck.discardActiveCard(true)

    expect(deck.discard[0].rotated).to.be.true
  })

  it('draw with active card not discarded', () => {
    const deck = mockCardDeck({ pile: ['A101', 'A102'] })
    deck.draw()

    expect(() => deck.draw()).to.throw('Active card is not discarded yet.')
  })

  it('getFloorFromDiscard', () => {
    const testData = [
      { discard: [], plusOne: false, expected: 1 },
      { discard: [], plusOne: true, expected: 1 },
      { discard: ['A105'], plusOne: false, expected: 1 },
      { discard: ['A105'], plusOne: true, expected: 2 },
      { discard: [{ id: 'A109', rotated: true }], plusOne: true, expected: 5 },
      { discard: ['A108', 'A105'], plusOne: true, expected: 2 }
    ]
    for (const { discard, plusOne, expected } of testData) {
      const deck = mockCardDeck({ discard })
      expect(deck.getFloorFromDiscard(plusOne), `${JSON.stringify(discard)} ${plusOne}`).to.eq(expected)
    }
  })

  it('draw with empty pile runs out of cards', () => {
    const deck = mockCardDeck({
      discard: [{ id: 'A106', rotated: true }, 'A101', 'A102', { id: 'A109', rotated: true }, 'A103'],
      seed: 7
    })

    const reshuffleFloor = deck.draw()

    expect(reshuffleFloor).to.eq(4)
    expect(deck.discard).to.have.lengthOf(0)
    const allCards = [deck.activeCard, ...deck.pile]
    expect(allCards).to.have.lengthOf(5)
    const rotatedIds = allCards.filter(item => item?.rotated).map(item => item?.card.id).toSorted((a, b) => (a ?? '').localeCompare(b ?? ''))
    expect(rotatedIds).to.eql(['A101', 'A106', 'A109'])
    expect(deck.toPersistence().seed).to.not.eq(7)
  })

  it('reshuffle is reproducible with the same seed', () => {
    const discard = ['A101', 'A102', 'A103', 'A105', 'A106', 'A107', 'A109', 'A110']
    const deck1 = mockCardDeck({ discard, seed: 123 })
    const deck2 = mockCardDeck({ discard, seed: 123 })

    deck1.draw()
    deck2.draw()

    expect(deck1.toPersistence()).to.eql(deck2.toPersistence())
    expect(deck1.activeCard).to.eql(deck2.activeCard)
  })

  it('does not rotate any cards when all discard cards are already rotated', () => {
    const deck = mockCardDeck({ discard: [{ id: 'A101', rotated: true }, { id: 'A105', rotated: true }] })

    deck.draw()

    expect([deck.activeCard, ...deck.pile].every(card => card?.rotated)).to.be.true
  })

  it('discardFromPile', () => {
    const deck = mockCardDeck({ pile: ['A101', 'A102', 'A103', 'A105'], discard: ['A106'] })

    expect(deck.discardFromPile(3)).to.be.undefined
    expect(deck.pile.map(item => item.card.id)).to.eql(['A105'])
    expect(deck.discard.map(item => item.card.id)).to.eql(['A103', 'A102', 'A101', 'A106'])
  })

  it('discardFromPile runs out of cards', () => {
    const deck = mockCardDeck({ pile: ['A101'], discard: ['A105', 'A106', 'A107'] })

    const reshuffleFloor = deck.discardFromPile(3)

    expect(reshuffleFloor).to.eq(1)
    expect(deck.pile).to.have.lengthOf(2)
    expect(deck.discard).to.have.lengthOf(2)
  })

  it('persistence', () => {
    const persistence = {
      pile: [{ id: 'A101', rotated: false }, { id: 'A109', rotated: true }],
      discard: [{ id: 'A110', rotated: true }],
      seed: 99
    }

    expect(CardDeck.fromPersistence(persistence).toPersistence()).to.eql(persistence)
  })
})
