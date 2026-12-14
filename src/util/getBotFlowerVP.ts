/** Scores a Window Box or Delivery by the number of flowers or matches. */
export default function getBotFlowerVP(count: number) : number {
  const scores = [0, 6, 8, 10, 12, 16]
  const score = scores[count]
  if (score === undefined) {
    throw new Error(`Invalid flower count: ${count}`)
  }
  return score
}
