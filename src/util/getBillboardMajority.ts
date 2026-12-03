import Player from '@/services/enum/Player'

/**
 * Gets the player with the most tokens on a floor for the reputation award.
 * At least 1 token is needed to qualify.
 * @param playerTokens Player's tokens on the floor
 * @param botTokens Lady Pei's tokens on the floor
 * @returns Player with the majority, undefined if tied or nobody has a token
 */
export default function getBillboardMajority(playerTokens: number, botTokens: number) : Player|undefined {
  if (playerTokens > botTokens) {
    return Player.PLAYER
  }
  if (botTokens > playerTokens) {
    return Player.BOT
  }
  return undefined
}
