import { cloneDeep } from 'lodash'
import { MarketColumn } from '@/store/state'
import { ref } from 'vue'
import Flower from './enum/Flower'
import getAllEnumValues from '@brdgm/brdgm-commons/src/util/enum/getAllEnumValues'
import findMandatory from '@brdgm/brdgm-commons/src/util/array/findMandatory'
import getMarketPrices, { MARKET_MAX_TOKENS, MARKET_STARTING_TOKENS } from '@/util/getMarketPrices'

/**
 * Manages the flower market: number of flower tokens per flower color column.
 * Buying removes the bottommost token (price raises), selling adds a token to the highest empty space (price drops).
 */
export default class MarketPrices {

  private readonly _columns

  private constructor(columns : MarketColumn[]) {
    this._columns = ref(columns)
  }

  /**
   * Buy and sell price per flower color (in order of the market board columns).
   */
  public get prices() : readonly FlowerPriceInfo[] {
    return this._columns.value.map(item => {
      const { buy, sell } = getMarketPrices(item.tokens)
      return { flower: item.flower, tokens: item.tokens, price: buy, priceSell: sell }
    })
  }

  public getTokens(flower : Flower) : number {
    return this.getColumn(flower).tokens
  }

  /**
   * Current (buy) price of the flower.
   */
  public getPrice(flower : Flower) : number {
    return getMarketPrices(this.getTokens(flower)).buy
  }

  /**
   * Price for selling the flower.
   */
  public getSellPrice(flower : Flower) : number {
    return getMarketPrices(this.getTokens(flower)).sell
  }

  /**
   * Sorts the given flowers by price, most expensive first. Ties are broken by the given priority.
   * @param flowers Flowers
   * @param priority Flower priority, highest first
   */
  public sortByPrice(flowers : readonly Flower[], priority : readonly Flower[]) : Flower[] {
    return flowers.toSorted((a, b) => this.getPrice(b) - this.getPrice(a)
        || priority.indexOf(a) - priority.indexOf(b))
  }

  /**
   * Gets the most expensive flower in the market, ties are broken by the given priority.
   * @param priority Flower priority, highest first
   */
  public getMostExpensiveFlower(priority : readonly Flower[]) : Flower {
    return this.sortByPrice(getAllEnumValues(Flower), priority)[0]
  }

  /**
   * Sets the number of tokens of a column (0-8).
   */
  public setTokens(flower : Flower, tokens : number) : void {
    this.getColumn(flower).tokens = Math.min(MARKET_MAX_TOKENS, Math.max(0, tokens))
  }

  /**
   * Lowers the price by one space: adds a token to the highest empty space of the column.
   * @returns Price of the filled space, or undefined if the column was already full
   */
  public addToken(flower : Flower) : number|undefined {
    const tokens = this.getTokens(flower)
    if (tokens >= MARKET_MAX_TOKENS) {
      return undefined
    }
    const price = getMarketPrices(tokens).sell
    this.setTokens(flower, tokens + 1)
    return price
  }

  /**
   * Increases the price by one space: removes the bottommost token of the column.
   * @returns true if a token was removed, false if the column was already empty
   */
  public removeToken(flower : Flower) : boolean {
    const tokens = this.getTokens(flower)
    if (tokens <= 0) {
      return false
    }
    this.setTokens(flower, tokens - 1)
    return true
  }

  /**
   * Gets total market price by summing the prices of all flowers.
   */
  public getTotalMarketPrice() : number {
    return this.prices.reduce((total, item) => total + item.price, 0)
  }

  /**
   * Gets persistence view of the market.
   */
  public toPersistence() : MarketColumn[] {
    return cloneDeep(this._columns.value)
  }

  private getColumn(flower : Flower) : MarketColumn {
    return findMandatory(this._columns.value, item => item.flower == flower)
  }

  /**
   * Initialize the market: each column filled from $10 to $4.
   */
  public static new() : MarketPrices {
    return new MarketPrices(getAllEnumValues(Flower).map(flower => ({ flower, tokens: MARKET_STARTING_TOKENS })))
  }

  /**
   * Re-creates the market from persistence.
   */
  public static fromPersistence(persistence : MarketColumn[]) : MarketPrices {
    return new MarketPrices(cloneDeep(persistence))
  }

}

export interface FlowerPriceInfo {
  flower: Flower
  tokens: number
  price: number
  priceSell: number
}
