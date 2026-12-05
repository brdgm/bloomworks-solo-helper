import Flower from '@/services/enum/Flower'
import getFlowerDeliveryVP from '@/util/getFlowerDeliveryVP'
import { expect } from 'chai'

describe('util/getFlowerDeliveryVP', () => {
  it('scores each color independently', () => {
    expect(getFlowerDeliveryVP([Flower.RED, Flower.PURPLE, Flower.PURPLE])).to.eq(5)
    expect(getFlowerDeliveryVP([Flower.RED, Flower.RED, Flower.RED, Flower.RED, Flower.RED])).to.eq(25)
    expect(getFlowerDeliveryVP([Flower.ORANGE, Flower.BLUE, Flower.YELLOW, Flower.PURPLE, Flower.RED])).to.eq(5)
  })
})
