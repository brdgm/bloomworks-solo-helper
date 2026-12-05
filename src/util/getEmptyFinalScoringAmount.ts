import { FinalScoringAmount } from '@/store/state'

/**
 * Empty end of game amounts.
 */
export default function getEmptyFinalScoringAmount() : FinalScoringAmount {
  return {
    milestonesVP: [],
    playerReputationAwardVP: [],
    reputationAwardsWon: [],
    playerFloricultureSteps: {}
  }
}
