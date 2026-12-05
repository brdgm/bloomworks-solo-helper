import getRoundSeason from '@/util/getRoundSeason'
import Season from '@/services/enum/Season'
import { expect } from 'chai'

describe('util/getRoundSeason', () => {
  it('getRoundSeason', () => {
    const testData = [
      { round: 1, season: Season.AUTUMN, year: 1 },
      { round: 4, season: Season.SUMMER, year: 1 },
      { round: 5, season: Season.AUTUMN, year: 2 },
      { round: 10, season: Season.WINTER, year: 3 },
      { round: 12, season: Season.SUMMER, year: 3 }
    ]
    for (const { round, season, year } of testData) {
      expect(getRoundSeason(round), `round ${round}`).to.eql({ season, year })
    }
  })
})
