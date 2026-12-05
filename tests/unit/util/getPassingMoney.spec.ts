import getPassingMoney from '@/util/getPassingMoney'
import { expect } from 'chai'

describe('util/getPassingMoney', () => {
  it('$2 when passing first, $0 after Lady Pei passed', () => {
    expect(getPassingMoney(false)).to.eq(2)
    expect(getPassingMoney(true)).to.eq(0)
  })
})
