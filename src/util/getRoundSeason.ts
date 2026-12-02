import Season from '@/services/enum/Season'
import getAllEnumValues from '@brdgm/brdgm-commons/src/util/enum/getAllEnumValues'

/**
 * Gets season and year of a round: 4 seasons per year starting with autumn of year 1.
 * @param round Round 1-12
 */
export default function getRoundSeason(round: number) : { season: Season, year: number } {
  const seasons = getAllEnumValues(Season)
  const index = Math.max(round - 1, 0)
  return {
    season: seasons[index % seasons.length],
    year: Math.floor(index / seasons.length) + 1
  }
}
