<template>
  <SideBar :navigationState="navigationState"/>
  <h1>{{t('player.bot')}}: {{t('roundTurnBotMilestone.title')}}</h1>

  <div class="mt-4 milestone" v-if="floor">
    <p v-html="t('roundTurnBotMilestone.runningOutOfCards')"></p>
    <p class="alert alert-info" v-html="t('roundTurnBotMilestone.claimMilestone', {floor})"></p>
  </div>

  <button class="btn btn-primary btn-lg mt-4" @click="next">
    {{t('action.next')}}
  </button>

  <DebugInfo :navigationState="navigationState"/>

  <FooterButtons :backButtonRouteTo="backButtonRouteTo" endGameButtonType="abortGame"/>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import NavigationState from '@/util/NavigationState'
import FooterButtons from '@/components/structure/FooterButtons.vue'
import { useStateStore } from '@/store/state'
import SideBar from '@/components/round/SideBar.vue'
import DebugInfo from '@/components/round/DebugInfo.vue'
import RouteCalculator from '@/services/RouteCalculator'
import getBotRoundTurn from '@/util/getBotRoundTurn'

export default defineComponent({
  name: 'RoundTurnBotMilestone',
  components: {
    FooterButtons,
    SideBar,
    DebugInfo
  },
  setup() {
    const { t } = useI18n()
    const route = useRoute()
    const state = useStateStore()

    const navigationState = new NavigationState(route, state)
    const { round, turn } = navigationState
    const routeCalculator = new RouteCalculator({round, turn})

    return { t, navigationState, state, round, turn, routeCalculator }
  },
  computed: {
    floor() : number|undefined {
      return this.navigationState.botMilestone?.floor
    },
    afterAction() : boolean {
      return this.navigationState.botMilestone?.afterAction ?? false
    },
    backButtonRouteTo() : string {
      if (this.afterAction) {
        return RouteCalculator.botActionRouteTo(this.round, this.turn)
      }
      return this.routeCalculator.getBackRouteTo(this.state)
    }
  },
  methods: {
    next() : void {
      if (this.afterAction) {
        this.state.storeRoundTurn(getBotRoundTurn(this.navigationState))
        void this.$router.push(this.routeCalculator.getNextRouteTo(this.state))
      }
      else {
        void this.$router.push(RouteCalculator.botActionRouteTo(this.round, this.turn))
      }
    }
  }
})
</script>

<style lang="scss" scoped>
.milestone {
  max-width: 35rem;
}
</style>
