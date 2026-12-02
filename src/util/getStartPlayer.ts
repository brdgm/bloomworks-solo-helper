import Player from '@/services/enum/Player'

/**
 * Gets the start player of a round (season): you start the first round, then the start player alternates.
 * @param round Round 1-12
 */
export default function getStartPlayer(round: number) : Player {
  return round % 2 == 1 ? Player.PLAYER : Player.BOT
}
