import Flower from '@/services/enum/Flower'
import { MarketColumn } from '@/store/state'
import getAllEnumValues from '@brdgm/brdgm-commons/src/util/enum/getAllEnumValues'

/**
 * Flower market persistence, 6 tokens per column ($4) unless given otherwise.
 */
export default function mockMarket(params?: MockMarketParams) : MarketColumn[] {
  return getAllEnumValues(Flower).map(flower => ({
    flower,
    tokens: params?.[flower] ?? 6
  }))
}

export type MockMarketParams = Partial<Record<Flower, number>>
