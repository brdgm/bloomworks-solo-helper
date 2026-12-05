import Flower from '@/services/enum/Flower'
import getFloricultureTracks from '@/util/getFloricultureTracks'
import getAllEnumValues from '@brdgm/brdgm-commons/src/util/enum/getAllEnumValues'
import { expect } from 'chai'

describe('util/getFloricultureTracks', () => {
  it('has an entry for each Flower enum value', () => {
    const flowers = getAllEnumValues(Flower)
    for (const flower of flowers) {
      expect(() => getFloricultureTracks(flower), `entry for ${flower}`).to.not.throw()
    }
  })

  it('matches the prototype board track limits and VP thresholds', () => {
    const expectedTracks = [
      { flower: Flower.ORANGE, max: 15, vp: [{ step: 6, vp: 6 }, { step: 10, vp: 10 }, { step: 13, vp: 13 }, { step: 15, vp: 16 }] },
      { flower: Flower.BLUE, max: 14, vp: [{ step: 5, vp: 6 }, { step: 8, vp: 10 }, { step: 11, vp: 13 }, { step: 14, vp: 16 }] },
      { flower: Flower.YELLOW, max: 13, vp: [{ step: 5, vp: 6 }, { step: 8, vp: 10 }, { step: 10, vp: 13 }, { step: 13, vp: 16 }] },
      { flower: Flower.PURPLE, max: 12, vp: [{ step: 4, vp: 6 }, { step: 7, vp: 10 }, { step: 10, vp: 13 }, { step: 12, vp: 16 }] },
      { flower: Flower.RED, max: 11, vp: [{ step: 4, vp: 6 }, { step: 7, vp: 10 }, { step: 9, vp: 13 }, { step: 11, vp: 16 }] }
    ]

    for (const expected of expectedTracks) {
      expect(getFloricultureTracks(expected.flower), expected.flower).to.eql(expected)
    }
  })
})
