import ReputationAwardTokens from '@/services/ReputationAwardTokens'
import Player from '@/services/enum/Player'
import WindowSelection from '@/services/enum/WindowSelection'
import WindowStates from '@/services/WindowStates'
import { WindowState } from '@/store/state'
import { expect } from 'chai'

describe('services/ReputationAwardTokens', () => {

  it('new starts empty', () => {
    const markers = ReputationAwardTokens.new()

    expect(markers.getTokenCount(1)).to.eq(0)
    expect(markers.getTokenCount(5)).to.eq(0)
  })

  it('addToken and getTokenCount', () => {
    const markers = ReputationAwardTokens.new()

    markers.addToken(2)
    markers.addToken(2)
    markers.addToken(4)

    expect(markers.getTokenCount(2)).to.eq(2)
    expect(markers.getTokenCount(4)).to.eq(1)
    expect(markers.getTokenCount(3)).to.eq(0)
  })

  it('toPersistence', () => {
    const markers = ReputationAwardTokens.new()
    markers.addToken(1)
    markers.addToken(3)
    markers.addToken(3)

    const persistence = markers.toPersistence()

    expect(persistence).to.eql([
      { floor: 1, count: 1 },
      { floor: 3, count: 2 }
    ])
  })

  it('toPersistence returns deep clone', () => {
    const markers = ReputationAwardTokens.new()
    markers.addToken(2)

    const persistence = markers.toPersistence()
    persistence.push({ floor: 5, count: 99 })

    expect(markers.getTokenCount(5)).to.eq(0)
  })

  it('fromPersistence', () => {
    const persistence = [
      { floor: 1, count: 3 },
      { floor: 4, count: 1 }
    ]

    const markers = ReputationAwardTokens.fromPersistence(persistence)

    expect(markers.getTokenCount(1)).to.eq(3)
    expect(markers.getTokenCount(4)).to.eq(1)
    expect(markers.getTokenCount(2)).to.eq(0)
  })

  it('fromPersistence creates independent copy', () => {
    const persistence = [{ floor: 2, count: 1 }]

    const markers = ReputationAwardTokens.fromPersistence(persistence)
    markers.addToken(2)

    expect(persistence[0].count).to.eq(1)
    expect(markers.getTokenCount(2)).to.eq(2)
  })

  it('addTokenToFloorWithFewestTokens - all empty', () => {
    const markers = ReputationAwardTokens.new()
    const windowStates = WindowStates.fromPersistence([])

    const floor = markers.addTokenToFloorWithFewestTokens(windowStates)

    // all floors tied at 0, highest floor wins
    expect(floor).to.eq(4)
    expect(markers.getTokenCount(4)).to.eq(1)
  })

  it('addTokenToFloorWithFewestTokens - reputation award tokens only', () => {
    const markers = ReputationAwardTokens.fromPersistence([
      { floor: 3, count: 2 },
      { floor: 4, count: 1 }
    ])
    const windowStates = WindowStates.fromPersistence([])

    const floor = markers.addTokenToFloorWithFewestTokens(windowStates)

    // floor 1=0, floor 2=0 → tied, highest floor wins → floor 2
    expect(floor).to.eq(2)
    expect(markers.getTokenCount(2)).to.eq(1)
  })

  it('addTokenToFloorWithFewestTokens - bot deliveries counted', () => {
    const markers = ReputationAwardTokens.new()
    const windows: WindowState[] = [
      { floor: 2, windowSelection: WindowSelection.LEFT, flowers: [], deliveries: [Player.BOT, Player.BOT] },
      { floor: 2, windowSelection: WindowSelection.RIGHT, flowers: [], deliveries: [Player.BOT] },
      { floor: 3, windowSelection: WindowSelection.LEFT, flowers: [], deliveries: [Player.BOT] }
    ]
    const windowStates = WindowStates.fromPersistence(windows)

    const floor = markers.addTokenToFloorWithFewestTokens(windowStates)

    // floor 1=0, floor 2=3, floor 3=1, floor 4=0 → tied 1&4 at 0, highest wins → floor 4
    expect(floor).to.eq(4)
    expect(markers.getTokenCount(4)).to.eq(1)
  })

  it('addTokenToFloorWithFewestTokens - only bot deliveries count, not player', () => {
    const markers = ReputationAwardTokens.new()
    const windows: WindowState[] = [
      { floor: 4, windowSelection: WindowSelection.LEFT, flowers: [], deliveries: [Player.PLAYER, Player.PLAYER] },
      { floor: 3, windowSelection: WindowSelection.LEFT, flowers: [], deliveries: [Player.BOT] }
    ]
    const windowStates = WindowStates.fromPersistence(windows)

    const floor = markers.addTokenToFloorWithFewestTokens(windowStates)

    // floor 1=0, floor 2=0, floor 3=1, floor 4=0 (player deliveries not counted)
    // tied 1,2,4 at 0, highest wins → floor 4
    expect(floor).to.eq(4)
  })

  it('addTokenToFloorWithFewestTokens - combined markers and deliveries', () => {
    const markers = ReputationAwardTokens.fromPersistence([
      { floor: 1, count: 1 },
      { floor: 4, count: 2 }
    ])
    const windows: WindowState[] = [
      { floor: 2, windowSelection: WindowSelection.LEFT, flowers: [], deliveries: [Player.BOT, Player.BOT] },
      { floor: 3, windowSelection: WindowSelection.LEFT, flowers: [], deliveries: [Player.BOT] }
    ]
    const windowStates = WindowStates.fromPersistence(windows)

    const floor = markers.addTokenToFloorWithFewestTokens(windowStates)

    // floor 1=1, floor 2=2, floor 3=1, floor 4=2 → tied 1&3 at 1, highest wins → floor 3
    expect(floor).to.eq(3)
    expect(markers.getTokenCount(3)).to.eq(1)
  })

  it('addTokenToFloorWithFewestTokens - ignores floor 5', () => {
    const markers = ReputationAwardTokens.new()
    const windows: WindowState[] = [
      { floor: 1, windowSelection: WindowSelection.LEFT, flowers: [], deliveries: [Player.BOT] },
      { floor: 2, windowSelection: WindowSelection.LEFT, flowers: [], deliveries: [Player.BOT] },
      { floor: 3, windowSelection: WindowSelection.LEFT, flowers: [], deliveries: [Player.BOT] },
      { floor: 4, windowSelection: WindowSelection.LEFT, flowers: [], deliveries: [Player.BOT] },
      { floor: 5, windowSelection: WindowSelection.LEFT, flowers: [], deliveries: [] }
    ]
    const windowStates = WindowStates.fromPersistence(windows)

    const floor = markers.addTokenToFloorWithFewestTokens(windowStates)

    // all floors 1-4 tied at 1, highest wins → floor 4 (not floor 5)
    expect(floor).to.eq(4)
  })

})
