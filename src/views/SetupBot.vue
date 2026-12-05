<template>
  <h1>{{t('setupBot.title')}}</h1>

  <div class="mt-3 instructions">
    <p v-html="t('setupBot.instructions.intro')"></p>
    <ol>
      <li v-html="t('setupBot.instructions.managedByApp')"></li>
      <li v-html="t('setupBot.instructions.ladyPei')"></li>
      <li v-html="t('setupBot.instructions.firstPlayer')"></li>
      <li>
        <span v-html="t('setupBot.instructions.chooseSetupCard')"></span>
        <DistinctFlowerSelection v-model="playerFlowers"/>
      </li>
      <li v-if="hasJob" v-html="t('setupBot.instructions.startingMoneyJob')"></li>
      <li v-else v-html="t('setupBot.instructions.startingMoneyNoJob')"></li>
    </ol>
  </div>

  <p v-if="hasJobSetupEffect" class="alert alert-warning" v-html="t(`jobReminder.setup.${job}`)"></p>

  <div class="alert alert-info">
    <h5>{{t('setupBot.soloModeRules.title')}}</h5>
    <ul class="mb-0">
      <li v-html="t('setupBot.soloModeRules.turnStructure')"/>
      <li v-html="t('setupBot.soloModeRules.passing')"/>
      <li v-html="t('setupBot.soloModeRules.milestones')"/>
      <li v-html="t('setupBot.soloModeRules.noBonuses')"/>
      <li v-html="t('setupBot.soloModeRules.noScoring')"/>
    </ul>
  </div>

  <p v-if="!isPlayerFlowerSelectionValid" class="alert alert-warning" v-html="t('setupBot.playerFlowerSelection.validationHint')"></p>

  <button class="btn btn-primary btn-lg" @click="startGame()" :disabled="!isPlayerFlowerSelectionValid">
    {{t('action.startGame')}}
  </button>

  <FooterButtons backButtonRouteTo="/setupGame" endGameButtonType="abortGame"/>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { useI18n } from 'vue-i18n'
import FooterButtons from '@/components/structure/FooterButtons.vue'
import { useStateStore } from '@/store/state'
import Flower from '@/services/enum/Flower'
import Job from '@/services/enum/Job'
import Jobs from '@/services/Jobs'
import DistinctFlowerSelection from '@/components/setup/DistinctFlowerSelection.vue'
import BotGarden from '@/services/BotGarden'
import CardDeck from '@/services/CardDeck'
import BotPersistenceWrapper from '@/services/BotPersistenceWrapper'
import WindowStates from '@/services/WindowStates'
import ReputationAwardTokens from '@/services/ReputationAwardTokens'
import getAllEnumValues from '@brdgm/brdgm-commons/src/util/enum/getAllEnumValues'
import { shuffle } from 'lodash'

export default defineComponent({
  name: 'SetupBot',
  components: {
    FooterButtons,
    DistinctFlowerSelection
  },
  setup() {
    const { t } = useI18n()
    const state = useStateStore()
    return { t, state }
  },
  data() {
    return {
      playerFlowers: [] as Flower[]
    }
  },
  computed: {
    isPlayerFlowerSelectionValid() : boolean {
      return this.playerFlowers.length >= 3 && this.playerFlowers.length <= 4
    },
    job() : Job|undefined {
      return this.state.setup.job
    },
    hasJob() : boolean {
      return this.job !== undefined
    },
    hasJobSetupEffect() : boolean {
      return Jobs.get(this.job)?.setupEffect ?? false
    }
  },
  methods: {
    startGame() : void {
      const priority = shuffle(getAllEnumValues(Flower))
      this.state.setup.initialBotPersistence = new BotPersistenceWrapper({
        cardDeck: CardDeck.new(this.state.setup.difficultyLevel),
        passCardCount: 0,
        priority,
        vp: 0,
        garden: BotGarden.new(this.playerFlowers),
        claimedMilestones: [],
        windowStates: WindowStates.new(),
        reputationAwardTokens: ReputationAwardTokens.new()
      }).toPersistence()
      this.state.rounds = []
      this.state.gameStartedAt = Date.now()
      void this.$router.push('/round/1/start')
    }
  }
})
</script>

<style lang="scss" scoped>
.instructions {
  max-width: 1000px;
  ol > li {
    margin-top: 0.5rem;
  }
}
</style>
