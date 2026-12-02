import getStartPlayer from '@/util/getStartPlayer'
import Player from '@/services/enum/Player'
import { expect } from 'chai'

describe('util/getStartPlayer', () => {
  it('alternates start player', () => {
    expect(getStartPlayer(1)).to.eq(Player.PLAYER)
    expect(getStartPlayer(2)).to.eq(Player.BOT)
    expect(getStartPlayer(11)).to.eq(Player.PLAYER)
    expect(getStartPlayer(12)).to.eq(Player.BOT)
  })
})
