<template>
  <div class="mt-4" v-if="state.setup.debugMode">
    <hr/>
    <p class="debug">
      <b>Round/Turn</b>: {{navigationState.round}}/{{navigationState.turn}}, <b>player</b>: {{navigationState.player ?? '-'}},
        <b>startPlayer</b>: {{navigationState.startPlayer}}, <b>playerPassed</b>: {{navigationState.playerPassed}}, <b>botPassed</b>: {{navigationState.botPassed}}<br/>
      <b>Drawn Card</b>: {{navigationState.botCard ?? '-'}}<br/>
      <b>Active Side</b>: {{navigationState.botCardSide ?? '-'}}<br/>
      <b>Action Floor</b>: {{navigationState.botActionFloor ?? '-'}}, <b>botPass</b>: {{navigationState.botPass}},
        <b>Milestone Claim</b>: {{navigationState.botMilestone ?? '-'}}<br/>
      <b>Bot Action</b>: {{navigationState.botAction ?? '-'}}<br/>
      <b>Pei Priority</b>: {{botPersistence.priority}}, <b>VP</b>: {{botPersistence.vp}}<br/>
      <b>Card Deck</b>: {{botPersistence.cardDeck}}<br/>
      <b>Pass Card Count</b>: {{botPersistence.passCardCount}}, <b>Claimed Milestones</b>: {{botPersistence.claimedMilestones}}<br/>
      <b>Bot Garden</b>: {{botPersistence.garden}}<br/>
      <b>Window States</b>: {{botPersistence.windowStates}}<br/>
      <b>Reputation Award Tokens</b>: {{botPersistence.reputationAwardTokens}}<br/>
      <b>Market</b>: {{navigationState.marketPrices.toPersistence()}}
    </p>
    <button type="button" class="btn btn-outline-secondary btn-sm mt-3" @click="downloadState">
      Download state
    </button>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { BotPersistence, useStateStore } from '@/store/state'
import NavigationState from '@/util/NavigationState'
import { name, version, appDeployName } from '@/../package.json'
import downloadJson from '@/util/downloadJson'

export default defineComponent({
  name: 'DebugInfo',
  setup() {
    const state = useStateStore()
    return { state }
  },
  props: {
    navigationState: {
      type: NavigationState,
      required: true
    }
  },
  computed: {
    botPersistence() : BotPersistence {
      return this.navigationState.botPersistence.toPersistence()
    }
  },
  methods: {
    downloadState() : void {
      const exportedAt = new Date().toISOString()
      downloadJson({
        application: name,
        version,
        exportedAt,
        route: this.$route.fullPath,
        state: this.state.$state,
        currentTurn: {
          botPersistence: this.botPersistence,
          market: this.navigationState.marketPrices.toPersistence()
        }
      }, `${appDeployName}-state-${exportedAt.replaceAll(':', '-')}.json`)
    }
  }
})
</script>

<style lang="scss" scoped>
.debug {
  font-size: small;
}
p.debug {
  margin: 0;
}
</style>
