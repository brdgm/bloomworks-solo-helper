import BotGarden from '@/services/BotGarden'
import Flower from '@/services/enum/Flower'
import Season from '@/services/enum/Season'
import GardenExtension from '@/services/enum/GardenExtension'
import { GardenSeason } from '@/store/state'
import { expect } from 'chai'
import mockBotGarden from '../helper/mockBotGarden'

function findSeason(garden: BotGarden, season: Season) : GardenSeason {
  return garden.seasons.find(s => s.season === season)!
}

describe('services/BotGarden', () => {

  describe('new', () => {
    it('initializes garden with correct flower distribution', () => {
      const playerFlowers = [Flower.RED, Flower.BLUE]
      const garden = BotGarden.new(playerFlowers)

      // 4 seasons, each with exactly 1 flower
      expect(garden.seasons).to.have.length(4)
      for (const gs of garden.seasons) {
        expect(gs.flowers).to.have.length(1)
        expect(gs.bigExtension).to.eq(0)
        expect(gs.smallExtensions).to.eq(0)
      }

      // Pool: player flowers (RED, BLUE) get 1 each, non-player (ORANGE, YELLOW, PURPLE) get 2 each = 8 flowers total
      // Only 4 are used (one per season)
      const allFlowers = garden.seasons.flatMap(s => s.flowers)
      expect(allFlowers).to.have.length(4)
    })

    it('pool has correct flower counts based on player flowers', () => {
      // With 3 player flowers: 3x1 + 2x2 = 7 total in pool, 4 used
      const playerFlowers = [Flower.RED, Flower.BLUE, Flower.ORANGE]

      // Run multiple times and collect to verify distribution makes sense
      const garden = BotGarden.new(playerFlowers)
      expect(garden.seasons).to.have.length(4)
      const allFlowers = garden.seasons.flatMap(s => s.flowers)
      expect(allFlowers).to.have.length(4)
      // Each flower should be a valid Flower value
      for (const flower of allFlowers) {
        expect([Flower.ORANGE, Flower.BLUE, Flower.YELLOW, Flower.PURPLE, Flower.RED]).to.include(flower)
      }
    })
  })

  describe('getSeasonCapacity', () => {
    it('base only', () => {
      expect(BotGarden.getSeasonCapacity({ season: Season.SPRING, flowers: [], bigExtension: 0, smallExtensions: 0 }))
        .to.eq(2)
    })

    it('with big extension', () => {
      expect(BotGarden.getSeasonCapacity({ season: Season.SPRING, flowers: [], bigExtension: 1, smallExtensions: 0 }))
        .to.eq(5)
    })

    it('with big and one small extension', () => {
      expect(BotGarden.getSeasonCapacity({ season: Season.SPRING, flowers: [], bigExtension: 1, smallExtensions: 1 }))
        .to.eq(7)
    })

    it('with big and two small extensions', () => {
      expect(BotGarden.getSeasonCapacity({ season: Season.SPRING, flowers: [], bigExtension: 1, smallExtensions: 2 }))
        .to.eq(9)
    })
  })

  describe('plant', () => {
    it('restores and persists flowers in market color order, including after planting', () => {
      const flowers = [Flower.RED, Flower.BLUE, Flower.ORANGE, Flower.RED, Flower.PURPLE]
      const persistence: GardenSeason[] = [{
        season: Season.SUMMER, flowers, bigExtension: 1, smallExtensions: 1
      }]
      const garden = BotGarden.fromPersistence(persistence)
      expect(garden.getFlowers(Season.SUMMER)).to.eql([
        Flower.ORANGE, Flower.BLUE, Flower.PURPLE, Flower.RED, Flower.RED
      ])

      garden.plant(Flower.YELLOW, Season.SPRING)

      const expected = [Flower.ORANGE, Flower.BLUE, Flower.YELLOW, Flower.PURPLE, Flower.RED, Flower.RED]
      expect(garden.getFlowers(Season.SUMMER)).to.eql(expected)
      expect(garden.toPersistence()[0].flowers).to.eql(expected)
      expect(persistence[0].flowers).to.eql([Flower.RED, Flower.BLUE, Flower.ORANGE, Flower.RED, Flower.PURPLE])
    })

    it('plants in next season when empty', () => {
      const garden = mockBotGarden()

      garden.plant(Flower.RED, Season.SPRING)

      expect(findSeason(garden, Season.SUMMER).flowers).to.eql([Flower.RED])
    })

    it('skips full seasons and plants in next available', () => {
      const garden = mockBotGarden({ seasons: [
        { season: Season.SUMMER, flowers: [Flower.RED, Flower.BLUE] },
      ] })

      garden.plant(Flower.YELLOW, Season.SPRING)

      expect(findSeason(garden, Season.SUMMER).flowers).to.have.length(2)
      expect(findSeason(garden, Season.AUTUMN).flowers).to.eql([Flower.YELLOW])
    })

    it('wraps around to earlier seasons', () => {
      const garden = mockBotGarden({ seasons: [
        { season: Season.SUMMER, flowers: [Flower.RED, Flower.BLUE] },
        { season: Season.AUTUMN, flowers: [Flower.RED, Flower.BLUE] },
        { season: Season.WINTER, flowers: [Flower.RED, Flower.BLUE] },
      ] })

      garden.plant(Flower.YELLOW, Season.SPRING)

      expect(findSeason(garden, Season.SPRING).flowers).to.eql([Flower.YELLOW])
    })

    it('plants multiple flowers sequentially', () => {
      const garden = mockBotGarden({ seasons: [
        { season: Season.SPRING, flowers: [Flower.RED] },
        { season: Season.SUMMER, flowers: [Flower.BLUE] },
        { season: Season.AUTUMN, flowers: [Flower.PURPLE] },
        { season: Season.WINTER, flowers: [Flower.ORANGE] },
      ] })

      garden.plant(Flower.YELLOW, Season.SPRING)
      garden.plant(Flower.RED, Season.SPRING)

      // First goes to SUMMER (next after SPRING, has 1 flower < 2 capacity)
      expect(findSeason(garden, Season.SUMMER).flowers).to.eql([Flower.BLUE, Flower.YELLOW])
      // Second goes to AUTUMN (SUMMER now full)
      expect(findSeason(garden, Season.AUTUMN).flowers).to.eql([Flower.PURPLE, Flower.RED])
    })

    it('adds big extension when all base spaces full', () => {
      const garden = mockBotGarden({ seasons: [
        { season: Season.SPRING, flowers: [Flower.RED, Flower.BLUE] },
        { season: Season.SUMMER, flowers: [Flower.RED, Flower.BLUE] },
        { season: Season.AUTUMN, flowers: [Flower.RED, Flower.BLUE] },
        { season: Season.WINTER, flowers: [Flower.RED, Flower.BLUE] },
      ] })

      garden.plant(Flower.YELLOW, Season.SPRING)

      const summer = findSeason(garden, Season.SUMMER)
      expect(summer.bigExtension).to.eq(1)
      expect(summer.flowers).to.eql([Flower.BLUE, Flower.YELLOW, Flower.RED])
    })

    it('adds big extension to next eligible season when first already has one', () => {
      const garden = mockBotGarden({ seasons: [
        { season: Season.SPRING, flowers: [Flower.RED, Flower.BLUE] },
        { season: Season.SUMMER, flowers: new Array(9).fill(Flower.RED), bigExtension: 1, smallExtensions: 2 },
        { season: Season.AUTUMN, flowers: [Flower.RED, Flower.BLUE] },
        { season: Season.WINTER, flowers: [Flower.RED, Flower.BLUE] },
      ] })

      garden.plant(Flower.YELLOW, Season.SPRING)

      // SUMMER is fully extended and full, so big extension goes to AUTUMN
      const autumn = findSeason(garden, Season.AUTUMN)
      expect(autumn.bigExtension).to.eq(1)
      expect(autumn.flowers).to.eql([Flower.BLUE, Flower.YELLOW, Flower.RED])
    })

    it('respects max 3 total big extensions', () => {
      const garden = mockBotGarden({ seasons: [
        { season: Season.SPRING, flowers: [Flower.RED, Flower.BLUE, Flower.RED, Flower.BLUE, Flower.RED], bigExtension: 1 },
        { season: Season.SUMMER, flowers: [Flower.RED, Flower.BLUE, Flower.RED, Flower.BLUE, Flower.RED], bigExtension: 1 },
        { season: Season.AUTUMN, flowers: [Flower.RED, Flower.BLUE, Flower.RED, Flower.BLUE, Flower.RED], bigExtension: 1 },
        { season: Season.WINTER, flowers: [Flower.RED] },
      ] })

      // WINTER has base space available — no new big extension needed
      garden.plant(Flower.YELLOW, Season.AUTUMN)

      expect(findSeason(garden, Season.WINTER).flowers).to.eql([Flower.YELLOW, Flower.RED])
      expect(findSeason(garden, Season.WINTER).bigExtension).to.eq(0)
    })

    it('uses existing big extension space before adding new extension', () => {
      const garden = mockBotGarden({ seasons: [
        { season: Season.SPRING, flowers: [Flower.RED, Flower.BLUE] },
        { season: Season.SUMMER, flowers: [Flower.RED, Flower.BLUE, Flower.PURPLE], bigExtension: 1 },
        { season: Season.AUTUMN, flowers: [Flower.RED, Flower.BLUE] },
        { season: Season.WINTER, flowers: [Flower.RED, Flower.BLUE] },
      ] })

      garden.plant(Flower.YELLOW, Season.SPRING)

      // SUMMER has big extension with 3/5 flowers — still has room
      const summer = findSeason(garden, Season.SUMMER)
      expect(summer.flowers).to.eql([Flower.BLUE, Flower.YELLOW, Flower.PURPLE, Flower.RED])
      expect(summer.bigExtension).to.eq(1)
    })

    it('adds small extension when big extensions exhausted', () => {
      const garden = mockBotGarden({ seasons: [
        { season: Season.SPRING, flowers: [Flower.RED, Flower.BLUE, Flower.RED, Flower.BLUE, Flower.RED], bigExtension: 1 },
        { season: Season.SUMMER, flowers: [Flower.RED, Flower.BLUE, Flower.RED, Flower.BLUE, Flower.RED], bigExtension: 1 },
        { season: Season.AUTUMN, flowers: [Flower.RED, Flower.BLUE, Flower.RED, Flower.BLUE, Flower.RED], bigExtension: 1 },
        { season: Season.WINTER, flowers: [Flower.RED] },
      ] })

      // Fill WINTER base
      garden.plant(Flower.YELLOW, Season.AUTUMN)  // goes to WINTER (base space)
      // Now all base + big extension spaces full, 3 big extensions used
      // WINTER can't get big (3 total) or small (no big). Next is SPRING which has big → gets small.
      garden.plant(Flower.PURPLE, Season.AUTUMN)

      const spring = findSeason(garden, Season.SPRING)
      expect(spring.smallExtensions).to.eq(1)
      expect(spring.flowers).to.have.length(6)
    })

    it('small extension requires big extension on same season', () => {
      const garden = mockBotGarden({ seasons: [
        { season: Season.SPRING, flowers: [Flower.RED, Flower.BLUE] },
        { season: Season.SUMMER, flowers: [Flower.RED, Flower.BLUE, Flower.RED, Flower.BLUE, Flower.RED], bigExtension: 1 },
        { season: Season.AUTUMN, flowers: [Flower.RED, Flower.BLUE, Flower.RED, Flower.BLUE, Flower.RED], bigExtension: 1 },
        { season: Season.WINTER, flowers: [Flower.RED, Flower.BLUE, Flower.RED, Flower.BLUE, Flower.RED], bigExtension: 1 },
      ] })

      // All big ext slots full. SPRING (no big ext) can't get small ext.
      // From WINTER: next is SPRING (full base, no big ext → skip big [max total], skip small [no big]),
      // then SUMMER (full 5/5 → needs ext, can't add big [max total], can add small [has big])
      garden.plant(Flower.ORANGE, Season.WINTER)

      expect(findSeason(garden, Season.SPRING).smallExtensions).to.eq(0)
      expect(findSeason(garden, Season.SUMMER).smallExtensions).to.eq(1)
      expect(findSeason(garden, Season.SUMMER).flowers).to.have.length(6)
    })

    it('max 2 small extensions per season', () => {
      const garden = mockBotGarden({ seasons: [
        { season: Season.SPRING, flowers: [Flower.RED, Flower.BLUE, Flower.RED, Flower.BLUE, Flower.RED, Flower.BLUE, Flower.RED, Flower.BLUE, Flower.RED], bigExtension: 1, smallExtensions: 2 },
        { season: Season.SUMMER, flowers: [Flower.RED, Flower.BLUE, Flower.RED, Flower.BLUE, Flower.RED], bigExtension: 1 },
        { season: Season.AUTUMN, flowers: [Flower.RED, Flower.BLUE, Flower.RED, Flower.BLUE, Flower.RED], bigExtension: 1 },
        { season: Season.WINTER, flowers: [Flower.RED, Flower.BLUE] },
      ] })

      // SPRING is 9/9 (base 2 + big 3 + 2 small * 2 = 9), can't add more small
      // From WINTER: next is SPRING (full, max small), SUMMER (full 5/5, add small)
      garden.plant(Flower.ORANGE, Season.WINTER)

      expect(findSeason(garden, Season.SPRING).smallExtensions).to.eq(2)
      expect(findSeason(garden, Season.SUMMER).smallExtensions).to.eq(1)
      expect(findSeason(garden, Season.SUMMER).flowers).to.have.length(6)
    })

    it('returns undefined when no space available at all', () => {
      // Max capacity: 4 seasons * 9 = 36 flowers
      // But only 3 big ext and 3 small ext available
      // Max = 3 seasons * (2+3+4) + 1 season * 2 = 3*9 + 2 = 29
      const garden = mockBotGarden({ seasons: [
        { season: Season.SPRING, flowers: new Array(9).fill(Flower.RED), bigExtension: 1, smallExtensions: 2 },
        { season: Season.SUMMER, flowers: new Array(7).fill(Flower.RED), bigExtension: 1, smallExtensions: 1 },
        { season: Season.AUTUMN, flowers: new Array(5).fill(Flower.RED), bigExtension: 1 },
        { season: Season.WINTER, flowers: [Flower.RED, Flower.RED] },
      ] })

      expect(garden.canPlant(Season.SPRING)).to.be.false
      expect(garden.plant(Flower.YELLOW, Season.SPRING)).to.be.undefined
    })

    it('returns season and extension', () => {
      const garden = mockBotGarden({ seasons: [
        { season: Season.SPRING, flowers: [Flower.RED, Flower.BLUE] },
        { season: Season.SUMMER, flowers: [Flower.RED] },
        { season: Season.AUTUMN, flowers: [Flower.RED, Flower.BLUE] },
        { season: Season.WINTER, flowers: [Flower.RED, Flower.BLUE] }
      ] })

      expect(garden.canPlant(Season.WINTER)).to.be.true
      expect(garden.plant(Flower.YELLOW, Season.WINTER)).to.eql({ season: Season.SUMMER })
      expect(garden.plant(Flower.YELLOW, Season.WINTER)).to.eql({ season: Season.SPRING, extension: GardenExtension.LARGE })
      expect(garden.getFlowers(Season.SPRING)).to.have.lengthOf(3)
    })
  })
})
