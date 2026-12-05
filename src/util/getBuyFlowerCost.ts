import getMarketPrices from './getMarketPrices'

/**
 * Calculates the total cost for buying flowers of one color: each flower is bought one at a time
 * for the price of the row of the bottommost token ($12 if the column is empty).
 * @param tokens Number of tokens in the flower market column
 * @param count Number of flowers to buy
 * @returns Total cost
 */
export default function getBuyFlowerCost(tokens: number, count: number) : number {
  let total = 0
  for (let i = 0; i < count; i++) {
    total += getMarketPrices(tokens - i).buy
  }
  return total
}
