import getMarketPrices from './getMarketPrices'

/**
 * Calculates the total revenue for selling flowers of one color: each flower is sold one at a time
 * for the price of the highest empty row ($1 if the column is full).
 * @param tokens Number of tokens in the flower market column
 * @param count Number of flowers to sell
 * @returns Total revenue
 */
export default function getSellFlowerRevenue(tokens: number, count: number) : number {
  let total = 0
  for (let i = 0; i < count; i++) {
    total += getMarketPrices(tokens + i).sell
  }
  return total
}
