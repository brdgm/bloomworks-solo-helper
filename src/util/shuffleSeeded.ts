/**
 * Shuffles the items (Fisher-Yates) with a seeded pseudo random number generator (mulberry32).
 * The same seed always produces the same order, so re-calculating a turn from the persisted state
 * (e.g. when navigating back and forth) reshuffles Lady Pei's deck the same way.
 * @param items Items to shuffle (not modified)
 * @param seed Seed
 * @returns Shuffled copy of the items and the seed for the next shuffle
 */
export default function shuffleSeeded<T>(items: readonly T[], seed: number) : { items: T[], nextSeed: number } {
  const random = mulberry32(seed)
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    const temp = result[i]
    result[i] = result[j]
    result[j] = temp
  }
  const nextSeed = Math.floor(random() * 4294967296)
  return { items: result, nextSeed }
}

function mulberry32(seed: number) : () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6D2B79F5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
