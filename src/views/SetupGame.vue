<template>
  <h1>{{t('setup.title')}}</h1>

  <PlayerColorSetup/>
  <MilestoneSeasonOrder/>
  <DifficultyLevel/>
  <JobSelection/>

  <button class="btn btn-primary btn-lg mt-4" @click="setupBot()">
    {{t('setupBot.title')}}
  </button>

  <FooterButtons endGameButtonType="abortGame"/>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { useI18n } from 'vue-i18n'
import FooterButtons from '@/components/structure/FooterButtons.vue'
import DifficultyLevel from '@/components/setup/DifficultyLevel.vue'
import JobSelection from '@/components/setup/JobSelection.vue'
import MilestoneSeasonOrder from '@/components/setup/MilestoneSeasonOrder.vue'
import PlayerColorSetup from '@/components/setup/PlayerColorSetup.vue'
import { useStateStore } from '@/store/state'
import MarketPrices from '@/services/MarketPrices'

export default defineComponent({
  name: 'SetupGame',
  components: {
    DifficultyLevel,
    JobSelection,
    MilestoneSeasonOrder,
    PlayerColorSetup,
    FooterButtons
  },
  setup() {
    const { t } = useI18n()
    const state = useStateStore()
    return { t, state }
  },
  methods: {
    setupBot() : void {
      this.state.setup.initialMarketPrices = MarketPrices.new().toPersistence()
      void this.$router.push('/setupBot')
    }
  }
})
</script>
