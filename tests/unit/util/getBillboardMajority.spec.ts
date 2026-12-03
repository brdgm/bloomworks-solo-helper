import getBillboardMajority from '@/util/getBillboardMajority'
import Player from '@/services/enum/Player'
import { expect } from 'chai'

describe('util/getBillboardMajority', () => {
  it('majority', () => {
    const expected = [
      { playerTokens: 3, botTokens: 2, majority: Player.PLAYER },
      { playerTokens: 0, botTokens: 1, majority: Player.BOT },
      { playerTokens: 2, botTokens: 2, majority: undefined },
      { playerTokens: 0, botTokens: 0, majority: undefined }
    ]
    for (const { playerTokens, botTokens, majority } of expected) {
      expect(getBillboardMajority(playerTokens, botTokens), `${playerTokens}:${botTokens}`).to.eq(majority)
    }
  })
})
