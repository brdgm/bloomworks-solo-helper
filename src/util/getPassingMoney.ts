/**
 * Gets the money the player gains for passing on the 2-player passing track ($2 / $0 spaces):
 * $2 if the player passes first, $0 if Lady Pei has already passed.
 * @param botPassed Lady Pei has already passed this season
 */
export default function getPassingMoney(botPassed: boolean) : number {
  return botPassed ? 0 : 2
}
