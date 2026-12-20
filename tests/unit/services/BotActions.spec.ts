import BotActions, { DeliveryActionResult, PlantActionResult, PriceHikeActionResult, SaleActionResult, WindowBoxActionResult } from '@/services/BotActions'
import BotPersistenceWrapper from '@/services/BotPersistenceWrapper'
import MarketPrices from '@/services/MarketPrices'
import Action from '@/services/enum/Action'
import Flower from '@/services/enum/Flower'
import FloorSelection from '@/services/enum/FloorSelection'
import GardenExtension from '@/services/enum/GardenExtension'
import Player from '@/services/enum/Player'
import Season from '@/services/enum/Season'
import WindowSelection from '@/services/enum/WindowSelection'
import { expect } from 'chai'
import mockBotPersistence from '../helper/mockBotPersistence'
import mockBotGarden from '../helper/mockBotGarden'
import mockMarket from '../helper/mockMarket'

const { ORANGE, BLUE, YELLOW, PURPLE, RED } = Flower
const { LEFT, MIDDLE, RIGHT } = WindowSelection
const PRIORITY_O_B_R_Y_P = [ORANGE, BLUE, RED, YELLOW, PURPLE]
const FULL_GARDEN_SEASON = { flowers: [RED, RED, RED, RED, RED, RED, RED, RED, RED], bigExtension: 1, smallExtensions: 2 }

describe('services/BotActions', () => {

  describe('plant', () => {
    it('plant 1: most expensive flower, next season', () => {
      const botPersistence = BotPersistenceWrapper.fromPersistence(mockBotPersistence({
        garden: mockBotGarden({ seasons: [{ season: Season.AUTUMN, flowers: [BLUE] }, { season: Season.WINTER, flowers: [ORANGE] }] })
      }))
      const market = MarketPrices.fromPersistence(mockMarket({ [RED]: 4 }))

      const result = new BotActions(botPersistence, market, Season.AUTUMN).execute({ action: Action.PLANT, plantCount: 1 }, { discardFloor: 1 }) as PlantActionResult

      expect(result.action).to.eq(Action.PLANT)
      expect(result.planted).to.eql([{ flower: RED, season: Season.WINTER, extension: undefined }])
      expect(market.getTokens(RED)).to.eq(5)
      expect(botPersistence.garden.getFlowers(Season.WINTER)).to.eql([ORANGE, RED])
    })

    it('plant 2: most expensive flower recalculated, ties by priority', () => {
      const botPersistence = BotPersistenceWrapper.fromPersistence(mockBotPersistence({ priority: PRIORITY_O_B_R_Y_P }))
      const market = MarketPrices.fromPersistence(mockMarket({ [RED]: 5 }))

      const result = new BotActions(botPersistence, market, Season.AUTUMN).execute({ action: Action.PLANT, plantCount: 2 }, { discardFloor: 1 }) as PlantActionResult

      expect(result.planted.map(item => item.flower)).to.eql([RED, ORANGE])
      expect(market.getTokens(RED)).to.eq(6)
      expect(market.getTokens(ORANGE)).to.eq(7)
    })

    it('plant with garden extension', () => {
      const botPersistence = BotPersistenceWrapper.fromPersistence(mockBotPersistence({
        garden: mockBotGarden({ seasons: [
          { season: Season.AUTUMN, flowers: [BLUE, BLUE] },
          { season: Season.WINTER, flowers: [BLUE, BLUE] },
          { season: Season.SPRING, flowers: [BLUE, BLUE] },
          { season: Season.SUMMER, flowers: [BLUE, BLUE] }
        ] })
      }))
      const market = MarketPrices.new()

      const result = new BotActions(botPersistence, market, Season.SUMMER).execute({ action: Action.PLANT, plantCount: 1 }, { discardFloor: 1 }) as PlantActionResult

      expect(result.planted).to.eql([{ flower: ORANGE, season: Season.AUTUMN, extension: GardenExtension.LARGE }])
    })

    it('plant with full market column', () => {
      const botPersistence = BotPersistenceWrapper.fromPersistence(mockBotPersistence())
      const market = MarketPrices.fromPersistence(mockMarket({ [ORANGE]: 8, [BLUE]: 8, [YELLOW]: 8, [PURPLE]: 8, [RED]: 8 }))

      const result = new BotActions(botPersistence, market, Season.AUTUMN).execute({ action: Action.PLANT, plantCount: 1 }, { discardFloor: 1 }) as PlantActionResult

      expect(result.planted.map(item => item.flower)).to.eql([ORANGE])
      expect(market.getTokens(ORANGE)).to.eq(8)
    })

    it('plant without space: no action', () => {
      const botPersistence = BotPersistenceWrapper.fromPersistence(mockBotPersistence({
        garden: mockBotGarden({ seasons: [
          { season: Season.AUTUMN, ...FULL_GARDEN_SEASON },
          { season: Season.WINTER, flowers: [RED, RED, RED, RED, RED, RED, RED], bigExtension: 1, smallExtensions: 1 },
          { season: Season.SPRING, flowers: [RED, RED, RED, RED, RED], bigExtension: 1 },
          { season: Season.SUMMER, flowers: [RED, RED] }
        ] })
      }))
      const market = MarketPrices.new()

      const result = new BotActions(botPersistence, market, Season.AUTUMN).execute({ action: Action.PLANT, plantCount: 2 }, { discardFloor: 1 }) as PlantActionResult

      expect(result.planted).to.eql([])
      expect(market.toPersistence()).to.eql(mockMarket())
    })
  })

  describe('window box', () => {
    it('most expensive window box on the highest floor', () => {
      const botPersistence = BotPersistenceWrapper.fromPersistence(mockBotPersistence({
        priority: PRIORITY_O_B_R_Y_P,
        garden: mockBotGarden({ seasons: [{ season: Season.AUTUMN, flowers: [BLUE, YELLOW, YELLOW, RED] }] })
      }))
      const market = MarketPrices.fromPersistence(mockMarket({ [RED]: 2, [YELLOW]: 4, [BLUE]: 4 }))

      const result = new BotActions(botPersistence, market, Season.AUTUMN).execute({ action: Action.WINDOW_BOX }, { discardFloor: 1 }) as WindowBoxActionResult

      expect(result).to.deep.include({ action: Action.WINDOW_BOX, floor: 4, windowSelection: LEFT, flowers: [BLUE, YELLOW, YELLOW, RED], vp: 12 })
      expect(result.fallbackFrom).to.be.undefined
      expect(botPersistence.windowStates.getWindowState(4, LEFT)?.deliveries).to.eql([Player.BOT])
      expect(botPersistence.toPersistence().windowStates.find(window => window.floor == 4)?.flowers)
          .to.eql([BLUE, YELLOW, YELLOW, RED])
      expect(botPersistence.vp).to.eq(12)
    })

    it('same arrangement exists on the floor: next lower floor (rulebook example)', () => {
      const botPersistence = BotPersistenceWrapper.fromPersistence(mockBotPersistence({
        priority: PRIORITY_O_B_R_Y_P,
        garden: mockBotGarden({ seasons: [{ season: Season.AUTUMN, flowers: [BLUE, YELLOW, YELLOW, RED] }] }),
        windowStates: [{ floor: 4, windowSelection: LEFT, flowers: [BLUE, YELLOW, YELLOW, RED], deliveries: [Player.PLAYER] }]
      }))
      const market = MarketPrices.fromPersistence(mockMarket({ [RED]: 2, [YELLOW]: 4, [BLUE]: 4 }))

      const result = new BotActions(botPersistence, market, Season.AUTUMN).execute({ action: Action.WINDOW_BOX }, { discardFloor: 1 }) as WindowBoxActionResult

      expect(result).to.deep.include({ floor: 3, windowSelection: LEFT, flowers: [BLUE, YELLOW, RED], vp: 10 })
    })

    it('next most expensive arrangement and next window', () => {
      const botPersistence = BotPersistenceWrapper.fromPersistence(mockBotPersistence({
        priority: PRIORITY_O_B_R_Y_P,
        garden: mockBotGarden({ seasons: [{ season: Season.AUTUMN, flowers: [BLUE, YELLOW, RED] }] }),
        windowStates: [
          { floor: 3, windowSelection: LEFT, flowers: [RED, BLUE, YELLOW], deliveries: [Player.PLAYER] },
          { floor: 2, windowSelection: LEFT, flowers: [BLUE, RED], deliveries: [Player.PLAYER] }
        ]
      }))
      const market = MarketPrices.fromPersistence(mockMarket({ [RED]: 2 }))

      const result = new BotActions(botPersistence, market, Season.AUTUMN).execute({ action: Action.WINDOW_BOX }, { discardFloor: 1 }) as WindowBoxActionResult

      expect(result).to.deep.include({ floor: 2, windowSelection: MIDDLE, flowers: [YELLOW, RED], vp: 8 })
    })

    it('right window', () => {
      const botPersistence = BotPersistenceWrapper.fromPersistence(mockBotPersistence({
        garden: mockBotGarden({ seasons: [{ season: Season.AUTUMN, flowers: [YELLOW] }] }),
        windowStates: [
          { floor: 1, windowSelection: LEFT, flowers: [RED], deliveries: [Player.PLAYER] },
          { floor: 1, windowSelection: MIDDLE, flowers: [BLUE], deliveries: [Player.PLAYER] }
        ]
      }))

      const result = new BotActions(botPersistence, MarketPrices.new(), Season.AUTUMN).execute({ action: Action.WINDOW_BOX }, { discardFloor: 1 }) as WindowBoxActionResult

      expect(result).to.deep.include({ floor: 1, windowSelection: RIGHT, flowers: [YELLOW], vp: 6 })
    })

    it('not possible: delivery max vp instead', () => {
      const botPersistence = BotPersistenceWrapper.fromPersistence(mockBotPersistence({
        garden: mockBotGarden({ seasons: [{ season: Season.AUTUMN, flowers: [RED] }] }),
        windowStates: [
          { floor: 1, windowSelection: LEFT, flowers: [BLUE], deliveries: [Player.PLAYER] },
          { floor: 1, windowSelection: MIDDLE, flowers: [ORANGE], deliveries: [Player.PLAYER] },
          { floor: 1, windowSelection: RIGHT, flowers: [YELLOW], deliveries: [Player.PLAYER] },
          { floor: 2, windowSelection: LEFT, flowers: [RED, BLUE], deliveries: [Player.PLAYER] }
        ]
      }))

      const result = new BotActions(botPersistence, MarketPrices.new(), Season.AUTUMN).execute({ action: Action.WINDOW_BOX }, { discardFloor: 1 }) as DeliveryActionResult

      expect(result).to.deep.include({ action: Action.DELIVERY, floor: 2, windowSelection: LEFT, matchCount: 1, vp: 6, fallbackFrom: Action.WINDOW_BOX })
      expect(botPersistence.windowStates.getWindowState(2, LEFT)?.deliveries).to.eql([Player.PLAYER, Player.BOT])
    })

    it('neither window box nor delivery possible: no action', () => {
      const botPersistence = BotPersistenceWrapper.fromPersistence(mockBotPersistence({
        garden: mockBotGarden({ seasons: [{ season: Season.AUTUMN, flowers: [RED] }] }),
        windowStates: [
          { floor: 5, windowSelection: LEFT, flowers: [ORANGE, BLUE, YELLOW, PURPLE, RED], deliveries: [Player.PLAYER, Player.BOT, Player.PLAYER, Player.BOT] },
          { floor: 1, windowSelection: LEFT, flowers: [BLUE], deliveries: [Player.PLAYER, Player.PLAYER] },
          { floor: 1, windowSelection: MIDDLE, flowers: [RED], deliveries: [Player.PLAYER, Player.PLAYER, Player.BOT] },
          { floor: 1, windowSelection: RIGHT, flowers: [YELLOW], deliveries: [Player.PLAYER, Player.PLAYER, Player.BOT] }
        ]
      }))

      const result = new BotActions(botPersistence, MarketPrices.new(), Season.AUTUMN).execute({ action: Action.WINDOW_BOX }, { discardFloor: 1 })

      expect(result).to.eql({ action: Action.NO_ACTION, vp: 0, fallbackFrom: Action.WINDOW_BOX })
    })
  })

  describe('delivery', () => {
    it('delivery ?: most matching window on the floor (rulebook example)', () => {
      const botPersistence = BotPersistenceWrapper.fromPersistence(mockBotPersistence({
        garden: mockBotGarden({ seasons: [{ season: Season.WINTER, flowers: [RED, ORANGE, ORANGE] }] }),
        windowStates: [
          { floor: 2, windowSelection: LEFT, flowers: [RED, BLUE], deliveries: [Player.PLAYER] },
          { floor: 2, windowSelection: MIDDLE, flowers: [RED, ORANGE], deliveries: [Player.PLAYER] }
        ]
      }))

      const result = new BotActions(botPersistence, MarketPrices.new(), Season.WINTER).execute(
          { action: Action.DELIVERY, floorSelection: FloorSelection.DISCARD }, { discardFloor: 2, actionFloor: 2 }) as DeliveryActionResult

      expect(result).to.deep.include({ action: Action.DELIVERY, floor: 2, windowSelection: MIDDLE, flowers: [RED, ORANGE], matchCount: 2, vp: 8 })
      expect(result.reputationAwardFloor).to.be.undefined
      expect(botPersistence.vp).to.eq(8)
    })

    it('delivery ?: tie left-to-right', () => {
      const botPersistence = BotPersistenceWrapper.fromPersistence(mockBotPersistence({
        garden: mockBotGarden({ seasons: [{ season: Season.AUTUMN, flowers: [RED] }] }),
        windowStates: [
          { floor: 2, windowSelection: MIDDLE, flowers: [RED, ORANGE], deliveries: [Player.PLAYER] },
          { floor: 2, windowSelection: RIGHT, flowers: [RED, BLUE], deliveries: [Player.PLAYER] }
        ]
      }))

      const result = new BotActions(botPersistence, MarketPrices.new(), Season.AUTUMN).execute(
          { action: Action.DELIVERY, floorSelection: FloorSelection.DISCARD }, { discardFloor: 2, actionFloor: 2 }) as DeliveryActionResult

      expect(result).to.deep.include({ floor: 2, windowSelection: MIDDLE, matchCount: 1 })
    })

    it('delivery ?: proceed upward', () => {
      const botPersistence = BotPersistenceWrapper.fromPersistence(mockBotPersistence({
        garden: mockBotGarden({ seasons: [{ season: Season.AUTUMN, flowers: [YELLOW] }] }),
        windowStates: [
          { floor: 5, windowSelection: LEFT, flowers: [ORANGE, BLUE, YELLOW, PURPLE, RED], deliveries: [] },
          { floor: 4, windowSelection: RIGHT, flowers: [RED, BLUE, BLUE, ORANGE], deliveries: [Player.PLAYER] },
          { floor: 2, windowSelection: LEFT, flowers: [YELLOW, YELLOW], deliveries: [Player.PLAYER] }
        ]
      }))

      const result = new BotActions(botPersistence, MarketPrices.new(), Season.AUTUMN).execute(
          { action: Action.DELIVERY, floorSelection: FloorSelection.DISCARD }, { discardFloor: 3, actionFloor: 3 }) as DeliveryActionResult

      expect(result).to.deep.include({ floor: 4, windowSelection: RIGHT, matchCount: 0, vp: 0 })
    })

    it('delivery ?: wrap around to floor 1', () => {
      const botPersistence = BotPersistenceWrapper.fromPersistence(mockBotPersistence({
        garden: mockBotGarden({ seasons: [{ season: Season.AUTUMN, flowers: [YELLOW] }] }),
        windowStates: [
          { floor: 5, windowSelection: LEFT, flowers: [ORANGE, BLUE, YELLOW, PURPLE, RED], deliveries: [Player.PLAYER, Player.PLAYER, Player.PLAYER, Player.PLAYER] },
          { floor: 3, windowSelection: RIGHT, flowers: [YELLOW, BLUE, ORANGE], deliveries: [Player.PLAYER] },
          { floor: 1, windowSelection: RIGHT, flowers: [RED], deliveries: [Player.PLAYER] }
        ]
      }))

      const result = new BotActions(botPersistence, MarketPrices.new(), Season.AUTUMN).execute(
          { action: Action.DELIVERY, floorSelection: FloorSelection.DISCARD }, { discardFloor: 4, actionFloor: 4 }) as DeliveryActionResult

      expect(result).to.deep.include({ floor: 1, windowSelection: RIGHT, matchCount: 0 })
    })

    it('delivery max VP: tie lowest floor (rulebook example)', () => {
      const botPersistence = BotPersistenceWrapper.fromPersistence(mockBotPersistence({
        garden: mockBotGarden({ seasons: [{ season: Season.AUTUMN, flowers: [RED, ORANGE, ORANGE] }] }),
        windowStates: [
          { floor: 5, windowSelection: LEFT, flowers: [ORANGE, BLUE, YELLOW, PURPLE, RED], deliveries: [] },
          { floor: 4, windowSelection: LEFT, flowers: [RED, ORANGE, ORANGE, BLUE], deliveries: [Player.PLAYER] },
          { floor: 3, windowSelection: MIDDLE, flowers: [RED, ORANGE, ORANGE], deliveries: [Player.PLAYER] },
          { floor: 3, windowSelection: RIGHT, flowers: [RED, ORANGE, ORANGE], deliveries: [Player.PLAYER] }
        ]
      }))

      const result = new BotActions(botPersistence, MarketPrices.new(), Season.AUTUMN).execute(
          { action: Action.DELIVERY, floorSelection: FloorSelection.MAX_VP }, { discardFloor: 4 }) as DeliveryActionResult

      expect(result).to.deep.include({ floor: 3, windowSelection: MIDDLE, matchCount: 3, vp: 10 })
    })

    it('delivery to the 5th floor: reputation award with fewest tokens, tie higher floor', () => {
      const botPersistence = BotPersistenceWrapper.fromPersistence(mockBotPersistence({
        garden: mockBotGarden({ seasons: [{ season: Season.AUTUMN, flowers: [ORANGE, BLUE, YELLOW, PURPLE, RED] }] }),
        windowStates: [
          { floor: 5, windowSelection: LEFT, flowers: [ORANGE, BLUE, YELLOW, PURPLE, RED], deliveries: [] },
          { floor: 2, windowSelection: LEFT, flowers: [RED, BLUE], deliveries: [Player.BOT] }
        ],
        reputationAwardTokens: [{ floor: 4, count: 1 }]
      }))

      const result = new BotActions(botPersistence, MarketPrices.new(), Season.AUTUMN).execute(
          { action: Action.DELIVERY, floorSelection: FloorSelection.MAX_VP }, { discardFloor: 1 }) as DeliveryActionResult

      expect(result).to.deep.include({ floor: 5, matchCount: 5, vp: 16, reputationAwardFloor: 3 })
      expect(botPersistence.reputationAwardTokens.getTokenCount(3)).to.eq(1)
    })

    it('no open window: window box instead', () => {
      const botPersistence = BotPersistenceWrapper.fromPersistence(mockBotPersistence({
        garden: mockBotGarden({ seasons: [{ season: Season.AUTUMN, flowers: [RED, BLUE] }] }),
        windowStates: [
          { floor: 5, windowSelection: LEFT, flowers: [ORANGE, BLUE, YELLOW, PURPLE, RED], deliveries: [Player.PLAYER, Player.PLAYER, Player.PLAYER, Player.PLAYER] }
        ]
      }))

      const result = new BotActions(botPersistence, MarketPrices.new(), Season.AUTUMN).execute(
          { action: Action.DELIVERY, floorSelection: FloorSelection.MAX_VP }, { discardFloor: 1 }) as WindowBoxActionResult

      expect(result).to.deep.include({ action: Action.WINDOW_BOX, floor: 2, windowSelection: LEFT, vp: 8, fallbackFrom: Action.DELIVERY })
    })
  })

  describe('sale', () => {
    it('most expensive flower of the current garden season', () => {
      const botPersistence = BotPersistenceWrapper.fromPersistence(mockBotPersistence({
        garden: mockBotGarden({ seasons: [{ season: Season.SPRING, flowers: [BLUE, RED] }] })
      }))
      const market = MarketPrices.fromPersistence(mockMarket({ [RED]: 3 }))

      const result = new BotActions(botPersistence, market, Season.SPRING).execute({ action: Action.SALE }, { discardFloor: 1 }) as SaleActionResult

      expect(result).to.eql({ action: Action.SALE, vp: 6, flower: RED, marketFull: false })
      expect(market.getTokens(RED)).to.eq(4)
      expect(botPersistence.vp).to.eq(6)
    })

    it('market full: 1 VP', () => {
      const botPersistence = BotPersistenceWrapper.fromPersistence(mockBotPersistence({
        garden: mockBotGarden({ seasons: [{ season: Season.SPRING, flowers: [BLUE] }] })
      }))
      const market = MarketPrices.fromPersistence(mockMarket({ [BLUE]: 8 }))

      const result = new BotActions(botPersistence, market, Season.SPRING).execute({ action: Action.SALE }, { discardFloor: 1 }) as SaleActionResult

      expect(result).to.eql({ action: Action.SALE, vp: 1, flower: BLUE, marketFull: true })
    })
  })

  describe('price hike', () => {
    it('chosen window has a window box', () => {
      const botPersistence = BotPersistenceWrapper.fromPersistence(mockBotPersistence({
        windowStates: [{ floor: 2, windowSelection: MIDDLE, flowers: [RED, RED], deliveries: [Player.PLAYER] }]
      }))
      const market = MarketPrices.new()

      const result = new BotActions(botPersistence, market, Season.AUTUMN).execute(
          { action: Action.PRICE_HIKE, floorSelection: FloorSelection.DISCARD, windowSelection: MIDDLE }, { discardFloor: 2, actionFloor: 2 }) as PriceHikeActionResult

      expect(result).to.eql({ action: Action.PRICE_HIKE, vp: 0, floor: 2, windowSelection: MIDDLE, flowers: [RED, RED] })
      expect(market.getTokens(RED)).to.eq(4)
    })

    it('next window left-to-right, top-to-bottom', () => {
      const expected = [
        { floor: 2, windowSelection: MIDDLE, found: { floor: 2, windowSelection: RIGHT } },
        { floor: 3, windowSelection: RIGHT, found: { floor: 2, windowSelection: LEFT } },
        { floor: 1, windowSelection: MIDDLE, found: undefined }
      ]
      for (const { floor, windowSelection, found } of expected) {
        const botPersistence = BotPersistenceWrapper.fromPersistence(mockBotPersistence({
          windowStates: [
            { floor: 5, windowSelection: LEFT, flowers: [ORANGE, BLUE, YELLOW, PURPLE, RED], deliveries: [] },
            { floor: 3, windowSelection: LEFT, flowers: [PURPLE, PURPLE, PURPLE], deliveries: [Player.PLAYER] },
            { floor: 2, windowSelection: LEFT, flowers: [BLUE, BLUE], deliveries: [Player.PLAYER] },
            { floor: 2, windowSelection: RIGHT, flowers: [BLUE, YELLOW], deliveries: [Player.PLAYER] },
            { floor: 1, windowSelection: LEFT, flowers: [ORANGE], deliveries: [Player.PLAYER] }
          ]
        }))

        const result = new BotActions(botPersistence, MarketPrices.new(), Season.AUTUMN).execute(
            { action: Action.PRICE_HIKE, floorSelection: FloorSelection.DISCARD, windowSelection }, { discardFloor: floor, actionFloor: floor }) as PriceHikeActionResult

        expect(result.floor, `${floor}${windowSelection}`).to.eq(found?.floor)
        expect(result.windowSelection, `${floor}${windowSelection}`).to.eq(found?.windowSelection)
      }
    })

    it('no window box found: no action', () => {
      const botPersistence = BotPersistenceWrapper.fromPersistence(mockBotPersistence())
      const market = MarketPrices.new()

      const result = new BotActions(botPersistence, market, Season.AUTUMN).execute(
          { action: Action.PRICE_HIKE, floorSelection: FloorSelection.DISCARD_PLUS_1, windowSelection: LEFT }, { discardFloor: 3, actionFloor: 4 }) as PriceHikeActionResult

      expect(result).to.eql({ action: Action.PRICE_HIKE, vp: 0, flowers: [] })
      expect(market.toPersistence()).to.eql(mockMarket())
    })

    it('5th floor: preset window box', () => {
      const botPersistence = BotPersistenceWrapper.fromPersistence(mockBotPersistence())
      const market = MarketPrices.fromPersistence(mockMarket({ [RED]: 0 }))

      const result = new BotActions(botPersistence, market, Season.AUTUMN).execute(
          { action: Action.PRICE_HIKE, floorSelection: FloorSelection.DISCARD_PLUS_1, windowSelection: RIGHT }, { discardFloor: 4, actionFloor: 5 }) as PriceHikeActionResult

      expect(result).to.deep.include({ floor: 5, windowSelection: LEFT })
      expect(market.toPersistence()).to.eql(mockMarket({ [ORANGE]: 5, [BLUE]: 5, [YELLOW]: 5, [PURPLE]: 5, [RED]: 0 }))
    })
  })

  it('no action and tempus fugit', () => {
    for (const action of [Action.NO_ACTION, Action.TEMPUS_FUGIT]) {
      const botPersistence = BotPersistenceWrapper.fromPersistence(mockBotPersistence())

      const result = new BotActions(botPersistence, MarketPrices.new(), Season.AUTUMN).execute({ action }, { discardFloor: 1 })

      expect(result, action).to.eql({ action, vp: 0 })
    }
  })

})
