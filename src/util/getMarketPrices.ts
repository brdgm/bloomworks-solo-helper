/**
 * Prices of the token rows of a flower market column, from top to bottom (there is no $9 and $11 row).
 */
const ROW_PRICES = [10, 8, 7, 6, 5, 4, 3, 2]
/** Price for buying a flower if the column is empty */
const EMPTY_COLUMN_PRICE = 12
/** Price for selling a flower if the column is full */
const FULL_COLUMN_PRICE = 1

export const MARKET_MAX_TOKENS = ROW_PRICES.length
/** Tokens per column at setup ($10 to $4) */
export const MARKET_STARTING_TOKENS = 6

/**
 * Gets the buy and sell price of a flower market column with the given number of tokens.
 * Buy price: row of the bottommost token ($12 if the column is empty).
 * Sell price: row of the highest empty space ($1 if the column is full).
 * @param tokens Number of tokens in the column (0-8)
 */
export default function getMarketPrices(tokens: number) : MarketPrice {
  return {
    buy: tokens <= 0 ? EMPTY_COLUMN_PRICE : ROW_PRICES[Math.min(tokens, MARKET_MAX_TOKENS) - 1],
    sell: tokens >= MARKET_MAX_TOKENS ? FULL_COLUMN_PRICE : ROW_PRICES[Math.max(tokens, 0)]
  }
}

export interface MarketPrice {
  buy: number
  sell: number
}
