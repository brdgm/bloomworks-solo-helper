<template>
  <SideBar :navigationState="navigationState"/>
  <h1>{{t('player.bot')}}: {{navigationState.playerTurnNumber}}</h1>

  <BotAction v-if="botCard" :deckCard="botCard" :action="navigationState.botAction"
      :windowStates="navigationState.botPersistence.windowStates"/>
  <p v-if="navigationState.botPass" class="alert alert-info mt-3" v-html="t('roundTurnBot.passesAfterAction')"/>

  <button type="button" class="btn btn-primary btn-lg mt-4 d-block" @click="next">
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
import BotAction from '@/components/round/BotAction.vue'
import { DeckCard } from '@/services/Card'
import RouteCalculator from '@/services/RouteCalculator'
import getBotRoundTurn from '@/util/getBotRoundTurn'

export default defineComponent({
  name: 'RoundTurnBot',
  components: {
    FooterButtons,
    SideBar,
    BotAction,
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
    botCard() : DeckCard|undefined {
      return this.navigationState.botCard
    },
    backButtonRouteTo() : string {
      if (this.navigationState.botMilestone && !this.navigationState.botMilestone.afterAction) {
        return RouteCalculator.botMilestoneRouteTo(this.round, this.turn)
      }
      return this.routeCalculator.getBackRouteTo(this.state)
    }
  },
  methods: {
    next() : void {
      this.state.storeRoundTurn(getBotRoundTurn(this.navigationState))
      if (this.navigationState.botMilestone?.afterAction) {
        void this.$router.push(RouteCalculator.botMilestoneRouteTo(this.round, this.turn))
      }
      else {
        void this.$router.push(this.routeCalculator.getNextRouteTo(this.state))
      }
    }
  }
})
</script>
