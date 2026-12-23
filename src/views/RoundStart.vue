<template>
  <SideBar :navigationState="navigationState" :readOnly="true"/>
  <h1>{{t('roundStart.title', {season: t(`season.${season}`), year})}}</h1>

  <p class="mt-4" v-html="t('roundStart.startPlayer', {player: t(`player.${navigationState.startPlayer}`)})"></p>

  <ul class="mb-4">
    <li v-html="t('roundStart.harvest')"></li>
  </ul>

  <p v-if="hasJobPhaseEffect" class="alert alert-warning" v-html="t('roundStart.jobPhase', {reminder: jobPhaseReminder})"></p>

  <button class="btn btn-primary btn-lg" @click="next()">
    {{t('action.next')}}
  </button>

  <DebugInfo :navigationState="navigationState"/>

  <FooterButtons :backButtonRouteTo="backButtonRouteTo" endGameButtonType="abortGame"/>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { useI18n } from 'vue-i18n'
import FooterButtons from '@/components/structure/FooterButtons.vue'
import { useStateStore } from '@/store/state'
import NavigationState from '@/util/NavigationState'
import { useRoute } from 'vue-router'
import SideBar from '@/components/round/SideBar.vue'
import DebugInfo from '@/components/round/DebugInfo.vue'
import RouteCalculator from '@/services/RouteCalculator'
import Jobs from '@/services/Jobs'

export default defineComponent({
  name: 'RoundStart',
  components: {
    FooterButtons,
    SideBar,
    DebugInfo
  },
  setup() {
    const { t } = useI18n()
    const state = useStateStore()
    const route = useRoute()

    const navigationState = new NavigationState(route, state)
    const { round, year, season } = navigationState
    const routeCalculator = new RouteCalculator({round})

    return { t, state, navigationState, round, year, season, routeCalculator }
  },
  computed: {
    backButtonRouteTo() : string|undefined {
      if (this.round > 1) {
        return RouteCalculator.lastTurnOfRoundRouteTo(this.state, this.round - 1)
      }
      return undefined
    },
    hasJobPhaseEffect() : boolean {
      return Jobs.get(this.state.setup.job)?.jobPhaseEffect ?? false
    },
    jobPhaseReminder() : string {
      return this.t(`jobReminder.jobPhase.${this.state.setup.job}`)
    }
  },
  methods: {
    next() : void {
      void this.$router.push(this.routeCalculator.getFirstTurnRouteTo(this.state))
    }
  }
})
</script>
