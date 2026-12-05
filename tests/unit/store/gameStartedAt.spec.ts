import { expect } from 'chai'
import { createPinia, setActivePinia } from 'pinia'
import { useStateStore } from '@/store/state'

describe('store game start time', () => {
  it('stores the timestamp in persistent state and clears it when the game is reset', () => {
    setActivePinia(createPinia())
    const state = useStateStore()
    state.gameStartedAt = 123456

    expect(state.$state.gameStartedAt).to.eq(123456)
    state.resetGame()
    expect(state.$state.gameStartedAt).to.be.undefined
  })
})
