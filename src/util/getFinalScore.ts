import { FinalScoringAmount } from '@/store/state'
import Flower from '@/services/enum/Flower'
import Player from '@/services/enum/Player'
import getAllEnumValues from '@brdgm/brdgm-commons/src/util/enum/getAllEnumValues'
import toNumber from '@brdgm/brdgm-commons/src/util/form/toNumber'
import getFloricultureTrack from './getFloricultureTracks'

/** Max. VP from one reputation award */
export const MAX_BILLBOARD_VP = 18
/** VP for Lady Pei for each reputation award (billboard) she wins */
export const BOT_BILLBOARD_VP = 12
const FLOORS = 4

/**
 * Calculates the end of game scoring of the player and Lady Pei.
 * Lady Pei scores her VP from actions (score track), entered milestone VP, 12 VP per reputation award she wins
 * and her garden extensions - no floriculture VP and no leftover resources.
 * A reputation award with tied majority is scored by neither player.
 * @param amount Entered amounts
 * @param bot Lady Pei's values tracked by the app
 */
export default function getFinalScore(amount: FinalScoringAmount, bot: BotScoringData) : FinalScoreResult {
  const player = toFinalScore({
    scoreTrack: toNumber(amount.playerScoreTrackVP),
    milestones: toNumber(amount.milestonesVP[0]),
    billboards: getBillboardVP(amount, Player.PLAYER),
    floriculture: getFloricultureVP(amount.playerFloricultureSteps),
    extensions: getExtensionsVP(toNumber(amount.playerGardenExtensionsLarge), toNumber(amount.playerGardenExtensionsSmall)),
    leftoverResources: toNumber(amount.playerBoosts) + Math.floor(toNumber(amount.playerLeftoverMoney) / 5)
  })
  const botScore = toFinalScore({
    scoreTrack: bot.scoreTrackVP,
    milestones: toNumber(amount.milestonesVP[1]),
    billboards: getBillboardVP(amount, Player.BOT),
    floriculture: 0,
    extensions: getExtensionsVP(bot.largeExtensions, bot.smallExtensions),
    leftoverResources: 0
  })
  return { player, bot: botScore }
}

function getBillboardVP(amount: FinalScoringAmount, player: Player) : number {
  let vp = 0
  for (let floor = 1; floor <= FLOORS; floor++) {
    if (amount.billboardsWon[floor-1] == player) {
      vp += player == Player.BOT ? BOT_BILLBOARD_VP : Math.min(MAX_BILLBOARD_VP, toNumber(amount.playerBillboardVP[floor-1]))
    }
  }
  return vp
}

function getFloricultureVP(steps: Partial<Record<Flower, number>>) : number {
  return getAllEnumValues(Flower).reduce((sum, flower) => {
    const flowerSteps = toNumber(steps[flower])
    const trackVP = getFloricultureTrack(flower).vp
        .filter(item => item.step <= flowerSteps)
        .reduce((max, item) => Math.max(max, item.vp), 0)
    return sum + trackVP
  }, 0)
}

function getExtensionsVP(large: number, small: number) : number {
  return large * 2 + small
}

function toFinalScore(categories: Omit<FinalScore, 'total'>) : FinalScore {
  const total = categories.scoreTrack + categories.milestones + categories.billboards
      + categories.floriculture + categories.extensions + categories.leftoverResources
  return { ...categories, total }
}

export interface BotScoringData {
  /** VP from Lady Pei's actions */
  scoreTrackVP: number
  largeExtensions: number
  smallExtensions: number
}

export interface FinalScore {
  scoreTrack: number
  milestones: number
  billboards: number
  floriculture: number
  extensions: number
  leftoverResources: number
  total: number
}

export interface FinalScoreResult {
  player: FinalScore
  bot: FinalScore
}
