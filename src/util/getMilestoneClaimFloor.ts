const MAX_FLOOR = 5

/**
 * Gets the milestone floor Lady Pei claims when her deck runs out: the given floor, or if she has already
 * claimed that milestone, the next floor upward (wrapping back around to floor 1) with a milestone she hasn't claimed.
 * @param floor Floor of the most recent card in the discard pile
 * @param claimedFloors Floors of the milestones Lady Pei has already claimed
 * @returns Floor to claim, or undefined if she has claimed all milestones
 */
export default function getMilestoneClaimFloor(floor: number, claimedFloors: readonly number[]) : number|undefined {
  for (let i = 0; i < MAX_FLOOR; i++) {
    const candidate = ((floor - 1 + i) % MAX_FLOOR) + 1
    if (!claimedFloors.includes(candidate)) {
      return candidate
    }
  }
  return undefined
}
