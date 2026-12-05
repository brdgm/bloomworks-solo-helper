import MarketPrices from '@/services/MarketPrices'
import Flower from '@/services/enum/Flower'
import { expect } from 'chai'
import mockMarket from '../helper/mockMarket'

const PRIORITY = [Flower.PURPLE, Flower.RED, Flower.ORANGE, Flower.BLUE, Flower.YELLOW]

describe('services/MarketPrices', () => {
  it('new', () => {
    const market = MarketPrices.new()

    expect(market.prices).to.have.lengthOf(5)
    for (const item of market.prices) {
      expect(item, item.flower).to.include({ tokens: 6, price: 4, priceSell: 3 })
    }
  })

  it('getPrice and getSellPrice', () => {
    const market = MarketPrices.fromPersistence(mockMarket({ [Flower.RED]: 0, [Flower.BLUE]: 8, [Flower.YELLOW]: 2 }))

    expect(market.getPrice(Flower.RED)).to.eq(12)
    expect(market.getSellPrice(Flower.RED)).to.eq(10)
    expect(market.getPrice(Flower.BLUE)).to.eq(2)
    expect(market.getSellPrice(Flower.BLUE)).to.eq(1)
    expect(market.getPrice(Flower.YELLOW)).to.eq(8)
    expect(market.getSellPrice(Flower.YELLOW)).to.eq(7)
  })

  it('getMostExpensiveFlower', () => {
    const market = MarketPrices.fromPersistence(mockMarket({ [Flower.BLUE]: 3 }))

    expect(market.getMostExpensiveFlower(PRIORITY)).to.eq(Flower.BLUE)
  })

  it('getMostExpensiveFlower tie uses priority', () => {
    const market = MarketPrices.fromPersistence(mockMarket({ [Flower.BLUE]: 3, [Flower.RED]: 3 }))

    expect(market.getMostExpensiveFlower(PRIORITY)).to.eq(Flower.RED)
  })

  it('sortByPrice', () => {
    const market = MarketPrices.fromPersistence(mockMarket({ [Flower.YELLOW]: 2, [Flower.BLUE]: 4 }))

    expect(market.sortByPrice([Flower.ORANGE, Flower.BLUE, Flower.YELLOW, Flower.YELLOW, Flower.PURPLE], PRIORITY))
        .to.eql([Flower.YELLOW, Flower.YELLOW, Flower.BLUE, Flower.PURPLE, Flower.ORANGE])
  })

  it('addToken', () => {
    const market = MarketPrices.fromPersistence(mockMarket({ [Flower.BLUE]: 7, [Flower.RED]: 8 }))

    expect(market.addToken(Flower.ORANGE)).to.eq(3)
    expect(market.getTokens(Flower.ORANGE)).to.eq(7)
    expect(market.addToken(Flower.BLUE)).to.eq(2)
    expect(market.getTokens(Flower.BLUE)).to.eq(8)
    expect(market.addToken(Flower.RED)).to.be.undefined
    expect(market.getTokens(Flower.RED)).to.eq(8)
  })

  it('removeToken', () => {
    const market = MarketPrices.fromPersistence(mockMarket({ [Flower.RED]: 0 }))

    expect(market.removeToken(Flower.ORANGE)).to.be.true
    expect(market.getTokens(Flower.ORANGE)).to.eq(5)
    expect(market.removeToken(Flower.RED)).to.be.false
    expect(market.getTokens(Flower.RED)).to.eq(0)
  })

  it('setTokens clamped', () => {
    const market = MarketPrices.new()

    market.setTokens(Flower.RED, 12)
    market.setTokens(Flower.BLUE, -2)

    expect(market.getTokens(Flower.RED)).to.eq(8)
    expect(market.getTokens(Flower.BLUE)).to.eq(0)
  })

  it('getTotalMarketPrice', () => {
    const market = MarketPrices.fromPersistence(mockMarket({ [Flower.RED]: 0 }))

    expect(market.getTotalMarketPrice()).to.eq(4 * 4 + 12)
  })

  it('persistence', () => {
    const persistence = mockMarket({ [Flower.RED]: 2 })
    const market = MarketPrices.fromPersistence(persistence)
    market.addToken(Flower.BLUE)

    expect(market.toPersistence()).to.eql(mockMarket({ [Flower.RED]: 2, [Flower.BLUE]: 7 }))
    expect(persistence).to.eql(mockMarket({ [Flower.RED]: 2 }))
  })
})
