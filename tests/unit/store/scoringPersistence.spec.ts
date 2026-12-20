import { expect } from 'chai'
import { createPinia } from 'pinia'
import piniaPluginPersistedState from 'pinia-plugin-persistedstate'
import { createApp, nextTick } from 'vue'
import { useStateStore } from '@/store/state'
import getEmptyFinalScoringAmount from '@/util/getEmptyFinalScoringAmount'

describe('store scoring persistence', () => {
  const key = '@brdgm/bloomworks-solo-helper.state'

  afterEach(() => localStorage.removeItem(key))

  it('restores scoring data and the submission flag, then clears both on reset', async () => {
    const pinia = createPinia().use(piniaPluginPersistedState)
    createApp({}).use(pinia)
    const state = useStateStore(pinia)
    const amount = { ...getEmptyFinalScoringAmount(), playerScoreTrackVP: 42 }
    state.finalScoringAmount = amount
    state.gameStatsSend = true
    await nextTick()

    const reloadedPinia = createPinia().use(piniaPluginPersistedState)
    createApp({}).use(reloadedPinia)
    const reloaded = useStateStore(reloadedPinia)
    expect(reloaded.finalScoringAmount).to.eql(amount)
    expect(reloaded.gameStatsSend).to.be.true
    reloaded.resetGame()
    await nextTick()

    const resetPinia = createPinia().use(piniaPluginPersistedState)
    createApp({}).use(resetPinia)
    const reset = useStateStore(resetPinia)
    expect(reset.finalScoringAmount).to.be.undefined
    expect(reset.gameStatsSend).to.be.false
  })
})
