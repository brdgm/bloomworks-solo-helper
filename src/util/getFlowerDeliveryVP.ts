import Flower from '@/services/enum/Flower'

/**
 * Scores each flower color as the square of the number delivered.
 */
export default function getFlowerDeliveryVP(flowers: readonly Flower[]) : number {
  const counts = new Map<Flower, number>()
  for (const flower of flowers) {
    counts.set(flower, (counts.get(flower) ?? 0) + 1)
  }
  return [...counts.values()].reduce((sum, count) => sum + count * count, 0)
}
